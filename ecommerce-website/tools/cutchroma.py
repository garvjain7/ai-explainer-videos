"""Cut a saturated product (amber glass + dark stopper) off a neutral backdrop.
usage: cutchroma.py in.jpg out.png [crop x0 y0 x1 y1]  — chroma/darkness mask, largest blob, holes filled, soft edge"""
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
im = Image.open(sys.argv[1]).convert('RGB')
if len(sys.argv) > 3:
    f = [float(v) for v in sys.argv[3:7]]; W, H = im.size; im = im.crop((int(f[0]*W), int(f[1]*H), int(f[2]*W), int(f[3]*H)))
a = np.asarray(im).astype(float) / 255
mx, mn = a.max(-1), a.min(-1); chroma = mx - mn; lum = a.mean(-1)
m = (chroma > .16) | (lum < .32)
m = nd.binary_opening(m, iterations=2)
lbl, n = nd.label(m); sizes = nd.sum(m, lbl, range(1, n + 1)); m = lbl == (1 + int(np.argmax(sizes)))
m = nd.binary_closing(m, iterations=6); m = nd.binary_fill_holes(m)
m &= ~((chroma < .1) & (lum > .62)); m = nd.binary_opening(m, iterations=3); m = nd.binary_fill_holes(m)
lbl, n = nd.label(m); m = lbl == (1 + int(np.argmax(nd.sum(m, lbl, range(1, n + 1))))); m = nd.binary_erosion(m, iterations=1)
al = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6))
out = im.convert('RGBA'); out.putalpha(al)
bb = al.getbbox(); out = out.crop((bb[0] - 4, bb[1] - 4, bb[2] + 4, bb[3] + 4)); out.save(sys.argv[2])
print(sys.argv[2], out.size, f'fg {m.mean()*100:.1f}%')
