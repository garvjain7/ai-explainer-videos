"""Cut a dark product off a light backdrop by luminance; drops anything touching the frame edge.
usage: cutdark.py in.jpg out.png Lthresh"""
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
im = Image.open(sys.argv[1]).convert('RGB'); im.thumbnail((1400, 1400))
L = np.asarray(im.convert('L')).astype(float); th = float(sys.argv[3])
fg = L < th
lbl, n = nd.label(fg)
edge = set(np.unique(np.concatenate([lbl[0], lbl[-1], lbl[:, 0], lbl[:, -1]]))) - {0}
sizes = nd.sum(fg, lbl, range(1, n + 1))
keep = [i + 1 for i, s in enumerate(sizes) if (i + 1) not in edge and s > 400]
fg = nd.binary_fill_holes(nd.binary_closing(np.isin(lbl, keep), iterations=3))
# soft edge: blend the hard mask with a luminance ramp near the boundary
ramp = np.clip((th + 40 - L) / 60, 0, 1)
near = nd.binary_dilation(fg, iterations=3) & ~nd.binary_erosion(fg, iterations=3)
a = np.where(near, np.maximum(ramp, 0) * nd.binary_dilation(fg, iterations=3), fg.astype(float))
a = Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.0))
out = im.convert('RGBA'); out.putalpha(a); out = out.crop(out.getbbox()); out.save(sys.argv[2]); print(sys.argv[2], out.size)
