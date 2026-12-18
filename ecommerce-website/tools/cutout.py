"""Cut a product off a plain studio backdrop.
Backdrop = quadratic surface (per Lab channel) fitted to the border strip; pixels close to it and
connected to the border are background. usage: cutout.py in.jpg out.png tol wL [crop x0 y0 x1 y1]"""
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
src, dst, tol, wL = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
im = Image.open(src).convert('RGB')
if len(sys.argv) > 5:
    f = [float(v) for v in sys.argv[5:9]]; W, H = im.size; im = im.crop((int(f[0]*W), int(f[1]*H), int(f[2]*W), int(f[3]*H)))
im.thumbnail((1400, 1400))
lab = np.asarray(im.convert('LAB')).astype(float); H, W = lab.shape[:2]
yy, xx = np.mgrid[0:H, 0:W] / np.array([H, W])[:, None, None]
m = np.zeros((H, W), bool); k = max(4, int(min(H, W) * .03)); m[:k] = m[-k:] = True; m[:, :k] = m[:, -k:] = True
A = np.stack([np.ones_like(xx), xx, yy, xx*xx, yy*yy, xx*yy], -1)
ref = np.zeros_like(lab)
for c in range(3):
    coef, *_ = np.linalg.lstsq(A[m], lab[..., c][m], rcond=None); ref[..., c] = A @ coef
d = np.sqrt((((lab - ref) * [wL, 1.6, 1.6]) ** 2).sum(-1))
lbl, n = nd.label(d < tol)
edge = list(set(np.unique(np.concatenate([lbl[0], lbl[-1], lbl[:, 0], lbl[:, -1]]))) - {0})
fg = ~np.isin(lbl, edge)
fg = nd.binary_opening(fg, iterations=2)
lbl2, n2 = nd.label(fg)
if n2:
    sizes = nd.sum(fg, lbl2, range(1, n2 + 1)); fg = np.isin(lbl2, [i + 1 for i, s in enumerate(sizes) if s > sizes.max() * 0.03])
fg = nd.binary_fill_holes(fg)
a = Image.fromarray((fg * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.4))
out = im.convert('RGBA'); out.putalpha(a); out = out.crop(out.getbbox()); out.save(dst)
print(dst, out.size, 'fg %.1f%%' % (fg.mean() * 100))
