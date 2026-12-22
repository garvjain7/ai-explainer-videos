p='src/main.js'; s=open(p,encoding='utf-8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
# hook label above every pin
r("""    if (i === 0 && t > 1.2) tag(g, 'AAPKA STARTUP?', p[0] + 44, cy - 56, { size: 28, bg: C.ink, color: C.paper, k: ease(t, 1.2, .25) });
  });""","""  });
  if (t > 1.2) { const p = cam.P(CITIES[0][1], CITIES[0][2], zt); tag(g, 'AAPKA STARTUP?', p[0] - 30, p[1] - 205, { size: 34, bg: C.ink, color: C.paper, align: 'center', k: ease(t, 1.2, .25) }); }""")
# stall point visible below the wall
r("[500, 1170], [590, 1056]], B = [[590, 1056],","[500, 1190], [590, 1095]], B = [[590, 1095],")
r("line([[590, 1056], [mix(590, 860, ease(t, 4.05, .9)), 1062 + push * 18]], 18);","line([[590, 1095], [mix(590, 870, ease(t, 4.05, .9)), 1097 + push * 16]], 18);")
r("[590 + Math.cos(a) * 46, 1052 + Math.sin(a) * 20], [590 + Math.cos(a) * (80 + push * 26), 1052 + Math.sin(a) * (34 + push * 10)]","[590 + Math.cos(a) * 46, 1092 + Math.sin(a) * 20], [590 + Math.cos(a) * (80 + push * 26), 1092 + Math.sin(a) * (30 + push * 8)]")
r("620, 1125, { size: 34","625, 1140, { size: 34")
# quarters read left to right
r("const at = i => [i < 4 ? M + i * 236 : M + (7 - i) * 236,","const at = i => [M + (i % 4) * 236,")
# milestone list visible from the start of the scene, ticked in turn
r("rise(g, s, 200, y - 6, t, t0 - .35, { size: 46, weight: 900 });","rise(g, s, 200, y - 6, t, 17.0 + i * .12, { size: 46, weight: 900, color: k > .5 ? C.ink : C.mid });")
r("rise(g, sub, 200, y + 46, t, t0 - .25,","rise(g, sub, 200, y + 46, t, 17.1 + i * .12,")
# no empty dots before the review steps arrive
r("    dot(104, yy - 14, 24, k > .5 ? C.sig : '#2A3570');","    if (k > 0) dot(104, yy - 14, 24 * k, C.sig);")
# cards gather into a readable stack
r("const x = mix([80, 390, 700][i], 390, join), y = mix([560, 900, 560][i], 760, join);","const x = mix([80, 390, 700][i], 390, join), y = mix([560, 900, 560][i], [560, 780, 1000][i], join);")
r("const h = mix(300, 830, grow), w = mix(320, 720, grow), x = 540 - w / 2, y = mix(720, 465, grow);","const h = mix(630, 830, grow), w = mix(320, 720, grow), x = 540 - w / 2, y = mix(560, 465, grow);")
open(p,'w',encoding='utf-8',newline='\n').write(s)
