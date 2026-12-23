import re
p = r'D:/AI Explainer Video/fssai-registration/preview-v2/src/main.js'
s = open(p, encoding='utf-8').read()
L = s.split('\n')

def find(prefix, start=0):
    for i in range(start, len(L)):
        if L[i].startswith(prefix):
            return i
    raise SystemExit('missing ' + prefix)

# ---- gate block: replace lines "const gate = grp()" .. "const licC"
a = find('const gate = grp()'); b = find('const licC = makeLicence')
gate = '''const gate = grp(); gC.add(gate); gate.position.set(0, 0, 0);
{ const R = 1.3, CY = -1.7;
  [-R, R].forEach(x => { gate.add(at(box(.26, 1.7, .5, mat.navy, .05), x, CY - .85, 0), at(box(.06, 1.7, .06, mat.brass, .02), x + (x < 0 ? .16 : -.16), CY - .85, .26)); });
  const ar = torus(R, .13, mat.navy, PI); ar.position.set(0, CY, 0); ar.scale.z = 2.2; gate.add(ar);
  const ar2 = torus(R - .13, .035, mat.brass, PI); ar2.position.set(0, CY, .28); gate.add(ar2);
  gate.add(at(box(3.0, .1, 1.1, mat.brass, .03), 0, -3.42, .05));
  const pl = grp(at(box(3.1, .62, .22, mat.navy, .05), 0, 0, 0), at(box(3.22, .06, .26, mat.brass, .02), 0, .34, 0), at(box(3.22, .06, .26, mat.brass, .02), 0, -.34, 0));
  const gl2 = label(3.0, .5, [['AUTHORITY REVIEW', 76, C.gold, 800]]); gl2.position.set(0, 0, .12); pl.add(gl2); pl.position.set(0, .35, 0); gate.add(pl); }
const scan = new THREE.Mesh(new THREE.PlaneGeometry(.1, 2.6), new THREE.MeshBasicMaterial({ color: '#FFD76A', transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false })); scan.position.set(0, -1.9, .1); gC.add(scan);
const flash = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 3.0), new THREE.MeshBasicMaterial({ map: K.ctex(256, 256, (c, w, h) => { const q = c.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2); q.addColorStop(0, 'rgba(255,236,170,1)'); q.addColorStop(.4, 'rgba(255,214,110,.45)'); q.addColorStop(1, 'rgba(255,200,80,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); }), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); flash.position.set(0, -1.9, -.2); gC.add(flash);'''.split('\n')
L[a:b] = gate

# ---- folder / gate / licence motion
a = find('  const fi = E(u, 1.5, .45, back)'); b = find('  const gq = E(u, 3.8')
mot = '''  const fi = E(u, 1.5, .45, back), mv = E(u, 2.0, .6, eio), thr = E(u, 2.55, .35, ei);
  folder.visible = u > 1.45 && u < 2.9; folder.position.set(0, lerp(.2, -1.9, mv), lerp(0, -1.7, thr)); folder.scale.setScalar(Math.max(.001, fi) * lerp(1, .6, mv) * lerp(1, .35, thr));
  const gp = E(u, 0, .6, eo); gate.position.y = (1 - gp) * -4;
  const sc = E(u, 2.35, .55, eio); scan.visible = sc > 0 && sc < 1; scan.position.x = lerp(-1.2, 1.2, sc);
  const fl = clamp(1 - Math.abs(u - 2.9) / .26); flash.material.opacity = fl * .9; flash.scale.setScalar(.35 + fl * .55);
  const lp = E(u, 2.9, 1.0, eio), q = eo(lp);
  licC.visible = u > 2.88; licC.position.set(0, lerp(-1.9, .1, q), lerp(-1.7, 2.2, q)); const s = lerp(.3, .96, q); licC.scale.set(s, s, s); licC.rotation.set(0, (1 - q) * PI * 1.2 + Math.sin(u * 1.2) * .08 * q, 0);'''.split('\n')
L[a:b] = mot
s = '\n'.join(L)

def rep(x, y):
    global s
    assert x in s, x[:60]
    s = s.replace(x, y, 1)
rep("gC.add(plate(bgM, -1.5));", "{ const bp = plate(bgM, -4); bp.scale.setScalar(1.7); gC.add(bp); }")
# scene B layout
rep("[['cart', -2.2], ['shop', -.6], ['factory', 1.0]]", "[['cart', -2.45], ['shop', -.85], ['factory', .75]]")
rep("g.base = new THREE.Vector3(1.05, y, 0)", "g.base = new THREE.Vector3(1.2, y, 0)")
rep("plateB.position.set(1.05, 2.4, .2)", "plateB.position.set(1.15, 1.95, .2)")
rep("plateB.position.y = 2.4 + (1 - ap) * 1.4", "plateB.position.y = 1.95 + (1 - ap) * 1.4")
rep("l.position.set(-.38, TBt + TH * L, .1)", "l.position.set(-.4, TBt + TH * L, .1)")
rep("label(1.0, .3, [[s, 92, C.gold, 800]]", "label(.9, .28, [[s, 92, C.gold, 800]]")
rep("lerp(3.0, TBt + TH * Lfn(c.s + .42), ei(clamp(k)))", "lerp(2.6, TBt + TH * Lfn(c.s + .42), ei(clamp(k)))")
open(p, 'w', encoding='utf-8').write(s)
print('ok')
