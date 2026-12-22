import json, re
# caption phrases by meaning: start time of each phrase's first word
json.dump([0.08,1.06,3.32,6.18,7.80,9.40,10.70,12.28,13.22,14.60,16.20,17.54,18.52,19.54,20.62,21.96,22.92,23.90,25.44,27.08,28.34,30.46,32.20,33.32,35.10,36.32,37.58,39.88,41.00,42.88,44.12,45.44,46.86,48.18,49.46], open('vo/phrases.json','w'))
p='src/main.js'; s=open(p,encoding='utf-8').read()
a=s.index("const PH = [[0, 5]"); b=s.index("function captions(t, out)")
s=s[:a]+"""const PST = await (await fetch('./vo/phrases.json')).json();            // start time of each caption phrase
const PHR = []; WD.forEach(w => { if (PST.includes(w[0])) PHR.push([]); PHR.at(-1).push(w); });
const PHS = PHR.map((ws, i) => ({ ws, a: ws[0][0], e: PHR[i + 1] ? Math.min(PHR[i + 1][0][0] - .02, ws.at(-1)[1] + .5) : DUR }));
"""+s[b:]
assert s.count("const p = phrases().find(")==1
s=s.replace("const p = phrases().find(","const p = PHS.find(")
open(p,'w',encoding='utf-8',newline='\n').write(s)
q='tools/srt.py'; t=open(q,encoding='utf-8').read()
a=t.index("out, cur = [], []"); b=t.index("def ts(s)")
t=t[:a]+"""P = json.load(open(os.path.join(R, 'vo/phrases.json')))
out = []
for w in W:
    if w[0] in P: out.append([])
    out[-1].append(w)
"""+t[b:]
t=t.replace("for a, b, t in cues: print(f'{a:6.2f} {t}')\n","")
open(q,'w',encoding='utf-8',newline='\n').write(t)
