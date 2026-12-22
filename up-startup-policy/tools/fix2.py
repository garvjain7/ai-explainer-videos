p='src/main.js'; s=open(p,encoding='utf-8').read()
for a,b in [("M, 575, t, 21.9","M, 545, t, 21.9"),("M - 4, 780, t, 21.95","M - 4, 735, t, 21.95"),("M, 850, t, 23.35","M, 805, t, 23.35"),("sy: 1055","sy: 1080")]:
    assert s.count(a)==1,a; s=s.replace(a,b)
open(p,'w',encoding='utf-8',newline='\n').write(s)
