p='src/main.js'; s=open(p,encoding='utf-8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
# S4: only the factor being named is on screen; all three return for the summary
r("[3.05, 1.52, -.02].forEach(y => s4.g.add(at(box(2.0, .08, .8, mat.wood, .02), 0, y, 0), at(box(2.02, .025, .02, mat.brass), 0, y + .03, .41)));",
  "const shelves = [3.05, 1.52, -.02].map(y => { const g = grp(at(box(2.0, .08, .8, mat.wood, .02), 0, y, 0), at(box(2.02, .025, .02, mat.brass), 0, y + .03, .41)); s4.g.add(g); return g; });")
r("  // S5\n","""  const all = t > 19.55, v0 = t < 17.85 || all, v1 = (t > 17.45 && t < 18.85) || all;
  shelves[0].visible = drum.visible = pointer.visible = v0; shelves[1].visible = dial.visible = v1; shelves[2].visible = t > 18.55; scaleObjs.forEach(o => o.visible = o.visible && t > 18.55);
  // S5
""")
# S5: footnotes take the headline's place so they never sit on the labels
r("head(t, CUT[4], CUT[5], 'TURNOVER BANDS · 1 APRIL 2026 SE'","head(t, CUT[4], 23.9, 'TURNOVER BANDS · 1 APRIL 2026 SE'")
r("note(t, 23.9, CUT[5], 'Importers, e-commerce: Central, any turnover', 1345, out, '#fff');","note(t, 23.9, CUT[5], 'Importers, e-commerce: Central, any turnover', 250, out, '#fff');")
r("note(t, 24.2, CUT[5], 'Kind of business se criteria badal sakte hain', 1405, out);","note(t, 24.2, CUT[5], 'Kind of business se criteria badal sakte hain', 318, out, '#F5B800');")
r("card(t, a, x, y + 22, s, sub, out, { size: 36 });","card(t, a, x, y + (i ? 22 : 4), s, sub, out, { size: 36 });")
# S3 gate fully in frame
r("[13.6, 4.4, 2.1, 7.2, 4.82, 1.05, 0], [16.02, 5.1, 1.9, 6.9, 4.8, 1.02, 0]","[13.6, 4.55, 2.1, 7.3, 4.98, 1.05, 0], [16.02, 5.2, 1.9, 7.0, 4.96, 1.02, 0]")
# S7 sign clear of the step bar
r("at(box(1.36, .3, .38, mat.navy, .05), SX7[3], 2.12, 0)","at(box(1.36, .3, .38, mat.navy, .05), SX7[3], 1.9, 0)")
r("SX7[3], 2.12, .2));","SX7[3], 1.9, .2));")
open(p,'w',encoding='utf-8',newline='\n').write(s)
