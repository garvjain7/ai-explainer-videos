"""DataMeet boundaries -> data/map.js (projected, simplified) + a check image.  python -I tools/geo.py <project>"""
import sys, json, struct, math, os
from PIL import Image, ImageDraw
P = sys.argv[1]; D = os.path.join(P, 'data', 'datameet')

def dbf(path):
    b = open(path, 'rb').read(); n, hl, rl = struct.unpack('<IHH', b[4:12])
    fields, o = [], 32
    while b[o] != 0x0D:
        fields.append((b[o:o+11].split(b'\0')[0].decode(), b[o+16])); o += 32
    out = []
    for i in range(n):
        o = hl + i*rl + 1; r = {}
        for name, ln in fields:
            r[name] = b[o:o+ln].decode('utf-8', 'replace').strip(); o += ln
        out.append(r)
    return out

def shp(path):
    b = open(path, 'rb').read(); o = 100; out = []
    while o < len(b):
        ln = struct.unpack('>I', b[o+4:o+8])[0]*2; c = b[o+8:o+8+ln]; o += 8+ln
        nparts, npts = struct.unpack('<ii', c[36:44])
        parts = list(struct.unpack('<%di' % nparts, c[44:44+4*nparts])) + [npts]
        base = 44+4*nparts
        pts = [struct.unpack_from('<dd', c, base+16*i) for i in range(npts)]
        out.append([pts[parts[k]:parts[k+1]] for k in range(nparts)])
    return out

def rings(g):
    t, c = g['type'], g['coordinates']
    if t == 'Polygon': return [c[0]]
    if t == 'MultiPolygon': return [p[0] for p in c]
    return []

def proj(p):  # equirectangular at India's mid latitude, km-like units, y north
    return ((p[0]-82.0)*math.cos(math.radians(22.5))*111.0, (p[1]-22.5)*111.0)

def area(r):
    return abs(sum(a[0]*b[1]-b[0]*a[1] for a, b in zip(r, r[1:]+r[:1])))/2

def simplify(pts, eps):
    if len(pts) < 8: return pts
    keep = [False]*len(pts); keep[0] = keep[-1] = True
    far = max(range(len(pts)), key=lambda i: math.dist(pts[i], pts[0])); keep[far] = True
    st = [(0, far), (far, len(pts)-1)]
    while st:
        i, j = st.pop(); a, b = pts[i], pts[j]; dx, dy = b[0]-a[0], b[1]-a[1]; L = math.hypot(dx, dy) or 1e-9
        best, bd = None, eps
        for k in range(i+1, j):
            d = abs(dx*(pts[k][1]-a[1]) - dy*(pts[k][0]-a[0]))/L
            if d > bd: best, bd = k, d
        if best is not None:
            keep[best] = True; st += [(i, best), (best, j)]
    return [p for p, k in zip(pts, keep) if k]

def clean(rs, eps, minarea):
    out = []
    for r in rs:
        q = [proj(p) for p in r]
        if area(q) < minarea: continue
        s = simplify(q, eps)
        if len(s) >= 4: out.append([[round(x, 1), round(y, 1)] for x, y in s])
    return sorted(out, key=area, reverse=True)

comp = json.load(open(os.path.join(D, 'india-composite.geojson'), encoding='utf-8'))
feats = comp.get('features', [comp])
india = clean([r for f in feats for r in rings(f.get('geometry', f))], 3.0, 60)
names = [r for r in dbf(os.path.join(D, 'Admin2.dbf'))]; geo = shp(os.path.join(D, 'Admin2.shp'))
key = [k for k in names[0] if k.upper().startswith('ST')][0]
states = {names[i][key]: geo[i] for i in range(len(geo))}
print('composite features', len(feats), 'rings kept', len(india), 'pts', sum(map(len, india)))
print(len(states), 'states:', ', '.join(sorted(states)))
up = clean(states['Uttar Pradesh'], 1.2, 20)
others = {n: clean(r, 4.0, 150) for n, r in states.items() if n != 'Uttar Pradesh'}
pts = [p for r in up for p in r]
print('UP rings', len(up), 'pts', len(pts), 'lon/lat check ok')
data = {'india': india, 'up': up, 'states': [r for v in others.values() for r in v]}
open(os.path.join(P, 'data', 'map.js'), 'w').write('window.MAP=' + json.dumps(data, separators=(',', ':')) + ';')
W, H = 1400, 1600; im = Image.new('RGB', (W, H), (235, 234, 230)); d = ImageDraw.Draw(im)
allp = [p for r in india for p in r]; xs, ys = [p[0] for p in allp], [p[1] for p in allp]
s = min((W-80)/(max(xs)-min(xs)), (H-80)/(max(ys)-min(ys)))
T = lambda r: [(40+(x-min(xs))*s, 40+(max(ys)-y)*s) for x, y in r]
for r in india: d.polygon(T(r), fill=(255, 255, 255))
for r in data['states']: d.line(T(r+r[:1]), fill=(170, 170, 170), width=1)
for r in up: d.polygon(T(r), fill=(30, 70, 230))
for r in india: d.line(T(r+r[:1]), fill=(10, 10, 10), width=2)
im.save(os.path.join(P, 'data', 'map-check.png'))
