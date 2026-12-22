p='src/main.js'; s=open(p,encoding='utf-8').read()
def r(a,b):
    global s
    assert s.count(a)==1,a; s=s.replace(a,b)
# S7: value keeps flowing along the exceptional part of the bar
r("    const m = cam.P(0, -95, 0), e = cam.P(-468, -95, 0);",
"""    if (b > .2) for (let j = 0; j < 9; j++) { const x = ((t * 230 + j * 150) % 1350); if (x > w - 468 - 70) continue;
      path(g, [[x, -46], [x + 34, -46], [x + 66, 0], [x + 34, 46], [x, 46], [x + 32, 0]].map(q => cam.P(q[0] + 20, q[1], 91))); g.fillStyle = C.night; g.globalAlpha = .55; g.fill(); g.globalAlpha = 1; }
    const m = cam.P(0, -95, 0), e = cam.P(-468, -95, 0);""")
# S8: close-up on budget & milestones once the page is complete
r("lay = ease(t, 30.45, 1.3, inout), done = ease(t, 31.65, .5);","lay = ease(t, 30.45, 1.3, inout), done = ease(t, 31.65, .5), cu = ease(t, 32.15, 1.5, inout);")
r("s: mix(.9, 1.02, lay), sx: 540, sy: 870, D: 3400 });","s: mix(.9, 1.02, lay) + .42 * cu, sx: 540 + 40 * cu, sy: 870 - 20 * cu, D: 3400 });\n    g.save(); g.beginPath(); g.rect(0, 462, W, 963); g.clip();")
r("size: 31 * mix(.9, 1.02, lay)","size: 31 * (mix(.9, 1.02, lay) + .42 * cu)")
r("    }\n    g.restore();\n    if (done > 0)","    }\n    g.restore(); g.restore();\n    if (done > 0)")
open(p,'w',encoding='utf-8',newline='\n').write(s)
