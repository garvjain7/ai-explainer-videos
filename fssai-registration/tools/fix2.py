p='src/main.js'; s=open(p,encoding='utf-8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
# S5: every premises gets a pillar face that carries its own label
r("const TIER = [{ x: -.55, y: .14, z: 1.15 }, { x: .5, y: .78, z: .05 }, { x: -.45, y: 1.58, z: -1.05 }];","const TIER = [{ x: -.55, y: .52, z: 1.15 }, { x: .5, y: 1.08, z: .05 }, { x: -.45, y: 1.86, z: -1.05 }];")
a=s.index("  [[20.46, .9"); b=s.index("  [[25.36, .4")
s=s[:a]+"  [[20.46, .9, 2.7, 9.4, -.1, .95, .3], [22.3, .5, 3.2, 9.8, 0, 1.15, 0], [23.6, -.2, 3.6, 10.0, -.05, 1.2, -.1], [25.36, .15, 3.4, 10.3, 0, 1.2, 0]],\n"+s[b:]
a=s.index("    const L = [[20.9"); b=s.index("    note(t, 23.9")
s=s[:a]+"""    const L = [[20.9, 0, 'Basic Registration', 'Turnover up to ₹1.5 crore'], [22.3, 1, 'State Licence', 'Above ₹1.5 cr up to ₹50 cr'], [23.5, 2, 'Central Licence', 'Turnover above ₹50 crore']];
    L.forEach(([a, i, s, sub]) => { const p = TIER[i], [x, y] = P2S(SET.s5.x + p.x, p.y, p.z + .42); card(t, a, x, y + 22, s, sub, out, { size: 36 }); });
"""+s[b:]
# S6: wordmark leaves before the headline arrives; ring a little tighter
r("p = E(t, 25.55, .4, eo), q = 1 - E(t, CUT[6] - .14, .14);","p = E(t, 25.55, .4, eo), q = 1 - E(t, 28.12, .16);")
r("const ordered = [Math.cos(b) * .9, 1.55 + Math.sin(b) * .9, -.12];","const ordered = [Math.cos(b) * .8, 1.42 + Math.sin(b) * .78, -.12];")
r("lerp(2.9, 1.55, mp)","lerp(2.9, 1.42, mp)")
# S7: lift the stations above the captions, keep the headline off the step bar
a=s.index("  [[32.12, -.35"); b=s.index("  [[37.46, .1")
seg=s[a:b]
import re
def low(m):
    v=[float(x) for x in m.group(1).split(',')]; v[2]-=.28; v[5]-=.28
    return '['+', '.join(('%g'%round(x,2)) for x in v)+']'
seg=re.sub(r'\[(\d[^\[\]]*)\]',low,seg)
s=s[:a]+seg+s[b:]
r("let y = 262;","let y = kicker ? 262 : 302;")
# S8
a=s.index("  [[37.46, .1"); b=s.index("  [[43.96, .55")
s=s[:a]+"  [[37.46, .1, 1.5, 4.5, 0, 1.18, 0], [39.6, -.7, 1.6, 5.3, 0, 1.18, 0], [41.0, .45, 1.55, 5.8, 0, 1.12, 0], [42.0, .2, 1.8, 6.1, 0, 1.38, 0], [43.96, -.25, 1.85, 6.5, 0, 1.38, 0]],\n"+s[b:]
r("fee.position.set(.62 * (1 - ei(fp)), lerp(2.75, .62, ei(fp))","fee.position.set(.62 * (1 - ei(fp)), lerp(2.2, .55, ei(fp))")
r("if (t < 41.7) plate8.position.y = 1.02 + E(t, 37.46, .5, eo) * .1;","if (t < 41.7) plate8.position.y = 1.02 + E(t, 37.46, .5, eo) * .1 + ren * .16;")
r("licence perpetual', 1320,","licence perpetual', 1345,")
r("zaroori', 1385,","zaroori', 1408,")
# S9: keep the licence holder in frame
a=s.index("  [[43.96, .55"); b=s.index("];\nfunction herm")
s=s[:a]+"  [[43.96, .6, 1.7, 5.8, .25, 1.45, 0], [45.2, -.15, 1.7, 7.3, .1, 1.45, 0], [46.8, 0, 1.6, 7.0, .08, 1.3, 0], [DUR, -.1, 1.5, 6.3, 0, 1.3, 0]],\n"+s[b:]
open(p,'w',encoding='utf-8',newline='\n').write(s)
