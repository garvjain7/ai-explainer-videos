p='src/main.js'; s=open(p,encoding='utf-8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
def shot(start, nxt, keys):
    global s
    a=s.index(start); b=s.index(nxt); s=s[:a]+keys+s[b:]
# S2: the shutter rolls UP as the business tries to open, orders come out, then it slams on them
r("t < 3.9 ? .08 : .08 + slam * .62 + E(t, 8.34, .1, ei) * .12;","lerp(.56, .06, E(t, 6.35, .9, eio)) + slam * .64 + E(t, 8.34, .1, ei) * .12;")
r("lerp(.82, .06, E(t, 6.3, 1.65, eio))","lerp(-.3, .1, E(t, 6.55, 1.35, eio))")
r("lerp(.78, .34, E(t, 6.7, 1.3))","lerp(-.3, .34, E(t, 6.95, 1.0, eio))")
r("bags2[1].visible = s9 ? t > 46.3 : t > 4.9;","bags2[1].visible = s9 ? t > 46.3 : t > 6.9;")
r("openLamp.visible = s9 ? t > 45.9 : t < 8.1;","openLamp.visible = s9 ? t > 45.9 : t > 6.9 && t < 8.1;")
shot("  [[3.14, -.35", "  [[9.36, .5",
     "  [[3.14, -.35, 1.85, 7.3, -.05, 1.42, 0], [4.55, .55, 1.7, 5.7, .36, 1.45, 0], [6.3, -.15, 1.75, 7.1, 0, 1.45, 0], [7.9, -.25, 1.75, 7.6, 0, 1.55, 0], [9.36, 0, 1.6, 7.0, -.05, 1.55, 0]],\n")
# S3: the wrong token is tried a second time and rejected again
r("const wd = fall(t, 9.55, .5, 1.3);","const wd = fall(t, 9.55, .5, 1.3) + (t > 10.45 && t < 10.78 ? Math.sin((t - 10.45) / .33 * PI) * .38 : 0);")
# S4: factory fully in frame, pull-back finished before the summary line
r("[19.1, .3, .9, 5.6, 0, .42, 0], [19.6, .15, .95, 5.9, 0, .5, 0], [20.46, 0, 2.3, 11.2, 0, 1.8, 0]]",
  "[19.1, .3, .9, 6.4, 0, .45, 0], [19.55, .15, .95, 6.6, 0, .55, 0], [20.1, 0, 2.3, 11.6, 0, 1.95, 0], [20.46, 0, 2.3, 11.3, 0, 1.9, 0]]")
r("card(t, a, x, y + (i ? 22 : 4), s, sub,","card(t, a, x, y + (i ? 22 : -26), s, sub,")
# S7: authority sign clear of the headline
a=s.index("  [[32.12"); b=s.index("  [[37.46, .1"); seg=s[a:b]
import re
def lift(m):
    v=[float(x) for x in m.group(1).split(',')]
    if v[0] >= 36.5: v[2]+=.2; v[5]+=.2
    return '['+', '.join('%g'%round(x,2) for x in v)+']'
s=s[:a]+re.sub(r'\[(\d[^\[\]]*)\]',lift,seg)+s[b:]
# end card keeps breathing
r("X.scale(.85 + .15 * c, .85 + .15 * c);","const br = .85 + .15 * c + (t > 49 ? .028 * Math.sin((t - 49) * 7) : 0); X.scale(br, br);")
r("const mw = 280, mh = IMG.mono.height * mw / IMG.mono.width;","{ const u = (t - 48.9) / 1.1; if (u > 0 && u < 1) { X.save(); X.beginPath(); X.roundRect(150, 250, 780, 420, 36); X.clip(); const gx = 150 + u * 1000 - 110, sg = X.createLinearGradient(gx, 0, gx + 220, 0); sg.addColorStop(0, 'rgba(245,184,0,0)'); sg.addColorStop(.5, 'rgba(245,184,0,.28)'); sg.addColorStop(1, 'rgba(245,184,0,0)'); X.fillStyle = sg; X.fillRect(gx, 250, 220, 420); X.restore(); } }\n  const mw = 280, mh = IMG.mono.height * mw / IMG.mono.width;")
open(p,'w',encoding='utf-8',newline='\n').write(s)
