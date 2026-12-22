p='src/main.js'; s=open(p,encoding='utf-8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
# bokeh: fewer, smaller, farther
r("for (let i = 0; i < 16; i++) g.add(at(ball(.035 + r() * .03, i % 3 ? mat.warm : mat.lamp), -4 + r() * 8, .4 + r() * 4, -5 - r() * 3));",
  "for (let i = 0; i < 9; i++) g.add(at(ball(.016 + r() * .014, i % 3 ? mat.warm : mat.lamp), -4 + r() * 8, .4 + r() * 4, -7 - r() * 3));")
r("g.add(at(ball(.09, mat.warm), WIN.x + .4, 1.96, -.6)); }","}")
# S2 framing
r("[[3.14, -.55, 1.85, 6.4, -.1, 1.42, 0], [5.6, .5, 1.75, 6.8, .1, 1.45, 0],","[[3.14, -.35, 1.85, 7.3, -.05, 1.42, 0], [5.6, .4, 1.75, 7.5, .05, 1.45, 0],")
# S3 framing, gate and calendar
r("[[9.36, .5, 2.2, 4.6, 0, 1.0, 0], [11.0, -.2, 2.0, 4.9, .05, 1.05, 0],","[[9.36, .5, 2.2, 5.5, 0, .76, 0], [11.0, -.2, 2.0, 5.8, .02, .8, 0],")
r("[13.6, 4.1, 2.1, 6.3, 4.6, 1.15, 0], [16.02, 4.9, 1.9, 6.0, 4.55, 1.12, 0]","[13.6, 4.4, 2.1, 7.2, 4.82, 1.05, 0], [16.02, 5.1, 1.9, 6.9, 4.8, 1.02, 0]")
r("file3.scale.setScalar(.55)","file3.scale.setScalar(.68)")
r("cal.position.set(4.35, .62, .55)","cal.position.set(4.05, .27, 1.05)")
r("q.position.set(4.3 + [-.4, .05, .42][i], 1.6 + [.05, .42, .12][i]","q.position.set(4.45 + [-.4, .05, .42][i], 1.45 + [.05, .34, .1][i]")
# S4: more space between shelves, one factor named at a time
r("[[2.05, 'CATEGORY'], [1.0, 'ANNUAL TURNOVER'], [-.02, 'OPERATING SCALE']].forEach(([y, s]) => { s4.g.add(at(box(2.0, .08, .8, mat.wood, .02), 0, y, 0), at(box(2.02, .025, .02, mat.brass), 0, y + .03, .41)); s4.g.add(at(label(1.1, .13, [[s, 40, C.gold, 800]]), 0, y - .12, .42)); });",
  "[3.05, 1.52, -.02].forEach(y => s4.g.add(at(box(2.0, .08, .8, mat.wood, .02), 0, y, 0), at(box(2.02, .025, .02, mat.brass), 0, y + .03, .41)));")
r("at(box(.07, 3.0, .07, mat.brass), -1.05, 1.5, -.35), at(box(.07, 3.0, .07, mat.brass), 1.05, 1.5, -.35)","at(box(.07, 4.3, .07, mat.brass), -1.05, 2.1, -.35), at(box(.07, 4.3, .07, mat.brass), 1.05, 2.1, -.35)")
r("drum.position.set(0, 2.09, -.05)","drum.position.set(0, 3.09, -.05)")
r("pointer.position.set(0, 2.66, .3)","pointer.position.set(0, 3.66, .3)")
r("pointer.position.y = 2.66 +","pointer.position.y = 3.66 +")
r("dial.position.set(0, 1.44, 0)","dial.position.set(0, 1.98, 0)")
a=s.index("  [[16.02, .5, 2.6"); b=s.index("  [[20.46, .9")
s=s[:a]+"""  [[16.02, .5, 3.6, 5.3, 0, 3.3, 0], [17.4, -.3, 3.5, 5.5, 0, 3.28, 0], [18.05, .2, 2.3, 5.3, 0, 1.98, 0], [18.6, -.15, 2.2, 5.4, 0, 1.96, 0], [19.1, .3, .9, 5.6, 0, .42, 0], [19.6, .15, .95, 5.9, 0, .5, 0], [20.46, 0, 2.3, 11.2, 0, 1.8, 0]],
"""+s[b:]
r("  head(t, CUT[3], CUT[4], 'KAUNSA LICENCE?', [['Yeh teen cheezein', 68, '#fff', 16.1], ['decide karti hain', 68, C.gold, 16.3]], out);",
"""  head(t, CUT[3], 17.8, 'LICENCE DEPENDS ON · 1', [['Business category', 74, '#fff', 16.2]], out);
  head(t, 17.8, 18.72, 'LICENCE DEPENDS ON · 2', [['Annual turnover', 80, '#fff', 17.82]], out);
  head(t, 18.72, 19.62, 'LICENCE DEPENDS ON · 3', [['Operating scale', 80, '#fff', 18.74]], out);
  head(t, 19.62, CUT[4], 'KAUNSA LICENCE?', [['Teeno ke hisaab se', 72, '#fff', 19.64]], out);""")
# S5: lift the staircase above the captions
r("[[20.46, .9, 2.5, 7.6, -.1, .85, .3], [22.3, .5, 3.0, 8.0, .0, 1.15, 0], [23.6, -.2, 3.4, 8.2, -.05, 1.35, -.1], [25.36, .15, 3.2, 8.6, 0, 1.25, 0]]",
  "[[20.46, .9, 2.4, 8.0, -.1, .45, .3], [22.3, .5, 2.9, 8.4, .0, .75, 0], [23.6, -.2, 3.3, 8.7, -.05, .9, -.1], [25.36, .15, 3.1, 9.0, 0, .85, 0]]")
r("[[20.9, 0, 'Basic Registration', 'Turnover up to ₹1.5 crore', 250, 30]","[[20.9, 0, 'Basic Registration', 'Turnover up to ₹1.5 crore', 260, -90]")
# readable headline band over any set
r("function overlay(t, out) {\n","function overlay(t, out) {\n  { const g = X.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, 'rgba(5,9,28,.82)'); g.addColorStop(.6, 'rgba(5,9,28,.5)'); g.addColorStop(1, 'rgba(5,9,28,0)'); X.fillStyle = g; X.fillRect(0, 0, W, 560); }\n")
open(p,'w',encoding='utf-8',newline='\n').write(s)
