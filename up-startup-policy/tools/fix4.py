p='src/main.js'; s=open(p,encoding='utf-8').read()
def r(a,b):
    global s
    assert s.count(a)==1,a; s=s.replace(a,b)
r("'UP Startup funding ke liye eligibility check karein'","'UP startup funding par professional consultancy'")
r("// ---------------- timeline + transitions ----------------","""// ---------------- cover (?cover=1): readable inside the 3:4 profile crop (y 240–1680) ----------------
function cover() {
  bg(C.paper); gridLines('rgba(14,27,71,.07)');
  rule(g, M, 300, W - 2 * M, 1, C.ink, 5);
  text(g, 'ELIGIBLE STARTUPS · POLICY 2026', M, 284, { size: 30, weight: 800, spacing: 2 });
  text(g, 'UTTAR PRADESH', M, 430, { size: 112, weight: 900, max: W - 2 * M });
  text(g, 'STARTUP', M, 590, { size: 190, weight: 900, max: W - 2 * M });
  text(g, 'FUNDING?', M, 760, { size: 190, weight: 900, max: W - 2 * M });
  const cam = camera({ x: UC[0], y: UC[1], pitch: .68, yaw: .08, s: .98, sx: 540, sy: 1140 });
  for (const r of MAP.up) prism(g, cam, r, 0, 110, { top: C.sig, side: '#B88700', stroke: C.ink, lw: 3.5 });
  g.fillStyle = C.ink; g.fillRect(M, 1455, W - 2 * M, 150);
  text(g, 'Seed capital up to ₹15 lakh', 540, 1550, { size: 60, weight: 900, color: C.paper, align: 'center', max: 860 });
  g.drawImage(WORD, 340, 1620, 400, 133);
}

// ---------------- timeline + transitions ----------------""")
r("window.TEXTS = CAPS.map(c => c[2]); window.render(","window.TEXTS = CAPS.map(c => c[2]);\nif (P.get('cover') === '1') window.render = () => { g.setTransform(SS, 0, 0, SS, 0, 0); cover(); };\nwindow.render(")
open(p,'w',encoding='utf-8',newline='\n').write(s)
