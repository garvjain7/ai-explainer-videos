import io
p='src/main.js'; s=open(p,encoding='utf-8').read()
def r(a,b):
    global s
    assert s.count(a)==1,a
    s=s.replace(a,b)
# captions: white card that grows with the words
r("""  g.fillStyle = dark ? C.night : C.paper; g.fillRect(M - 20, y0 - 58, bw + 40, lines.length * 60 + 22);""",
"""  let n = 0, seen = 0; { let a2 = 0; for (const l of lines) { let x = 0; for (const [word, ww] of l) { if (t >= c[0] + span * a2 / tot - .06) seen = Math.max(seen, x + ww); a2 += word.length + 2; x += ww + sp; } } }
  const cw = Math.min(bw, Math.max(seen, 120)) + 52;
  g.fillStyle = 'rgba(14,27,71,.16)'; g.fillRect(M - 8, y0 - 46, cw, lines.length * 60 + 22);
  g.fillStyle = dark ? '#16205A' : C.white; g.fillRect(M - 20, y0 - 58, cw, lines.length * 60 + 22);""")
r("y0 = 1500 - (lines.length - 1) * 29","y0 = 1520 - (lines.length - 1) * 29")
# S2: ghost word instead of a dashed box
r("""  if (t < 4.45) { g.strokeStyle = C.ink; g.lineWidth = 3; g.setLineDash([14, 12]); g.strokeRect(M, 500, W - 2 * M, 150); g.setLineDash([]); }""",
"""  if (t < 4.75) { g.globalAlpha = .14 * ease(t, 2.4, .3); text(g, 'GROWTH', M, 640, { size: 228, weight: 900, max: W - 2 * M }); g.globalAlpha = 1; }""")
r("""  if (go > 0) { tag(g, 'ISE RUKAWAT MAT BANNE DIJIYE', M, 690, { size: 34, k: go }); }\n""","")
r("g.stroke();\n    g.fillStyle = C.ink; g.fillRect(end[0] - 17","g.stroke();\n    if (!(p === pts && go > 0)) g.fillStyle = C.ink, g.fillRect(end[0] - 17")
# S3 map clear of the title
r("s: mix(1.45, mix(1.12, .62, move), up), sx: mix(540, 800, move), sy: mix(960, mix(1130, 380, move), up)",
  "s: mix(1.45, mix(1.12, .44, move), up), sx: mix(540, 862, move), sy: mix(960, mix(1130, 440, move), up)")
# S5 device below the figure
r("ex = mix(175, 0, close)","ex = mix(128, 0, close)")
r("s: mix(.9, 1.22, close), sx: 540, sy: mix(1140, 1050, close)","s: mix(.88, 1.22, close), sx: 540, sy: mix(1230, 1060, close)")
# S6 flatter lane
r("yaw: mix(-.32, -.6, ease(t, 17.1, 3.4, inout))","yaw: mix(-.42, -.2, ease(t, 17.1, 3.4, inout))")
r("sy: mix(1060, 1010, launch)","sy: mix(1060, 990, launch)")
# S7
r("sx: mix(540, 500, b), sy: 1180","sx: mix(540, 500, b), sy: 1055")
r("M, 1250 + i * 66","M, 1215 + i * 60")
r("690, 1330, t","690, 1275, t"); r("690, 1374, t","690, 1319, t")
r("{ size: 90, weight: 900, color: C.paper, max: W - 2 * M, t1: 21.75 }","{ size: 82, weight: 900, color: C.paper, t1: 21.75 }")
# S8 budget bars: straight-on, labels on paper
a=s.index("    const cam = camera({ pitch: .8, yaw: -.35"); b=s.index("    g.restore();\n  } else {",a)
s=s[:a]+"""    const cam = camera({ pitch: .62, yaw: mix(-.14, 0, ease(t, 29.05, 1.3, inout)), s: 1, sx: 540, sy: 940, D: 3600 });
    // funding requirement as a budget: four labelled bars (example split)
    [['PROTOTYPE', 1.0, '#41559F'], ['TRIALS', .62, C.ink], ['TOOLS', .46, '#8B8F9E'], ['MARKETING', .78, C.sig]].forEach(([s, v, col], i) => {
      const y = 330 - i * 225, gr = ease(t, 29.15 + i * .12, .55, out), wd = 90 + 780 * v * gr;
      prism(g, cam, rrect(-440 + wd / 2, y - 30, wd, 86, 10), 0, 60, { top: col, stroke: C.ink, lw: 2.5 });
      const p = cam.P(-436, y + 38, 60); text(g, s, p[0], p[1], { size: 40, weight: 900 });
    });
    text(g, 'Illustrative budget plan', 540, 1385, { size: 30, weight: 600, align: 'center', color: '#4A5273' });
"""+s[b:]
# S8 proposal page: square to camera so the type sits on it
r("yaw: mix(-.5, -.12, ease(t, 30.35, 3.4, inout)), s: mix(.98, 1.16, lay), sx: 540, sy: 960","yaw: mix(-.45, 0, lay), s: mix(.9, 1.02, lay), sx: 540, sy: 870")
r("size: 31 * mix(.98, 1.16, lay)","size: 31 * mix(.9, 1.02, lay)")
r("const y = 210 - i * 140","const y = 180 - i * 138")
# S9
r("s: mix(1.02, 1.2, k), sx: 540, sy: 1070","s: mix(.95, 1.1, k), sx: 540, sy: 1140")
open(p,'w',encoding='utf-8',newline='\n').write(s)
