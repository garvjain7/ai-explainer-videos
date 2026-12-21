"""Foley for Startup Tax Exemption (Swiss Motion): the sounds of print, dry and close, no reverb —
block snap, numeral thunk, knife "tss", paper slide, felt thump, ruler line, stepped clicks. Procedural.
Usage: foley.py <events.json> <harmony.json> <out.wav>   (DUR, LIB in env)"""
import sys, os, json, wave
import numpy as np
sys.path.insert(0, os.path.join(os.environ['LIB'], 'core/audio'))
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, add
HAR = json.load(open(sys.argv[2])); DUR = float(os.environ['DUR']); N = int(DUR * SR); out = np.zeros((N, 2))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def note(t, deg, octv=1):
    b = max(0, min(len(HAR) - 1, int(t // 2.0))); ns = sorted(n % 12 + 60 for n in HAR[b]['notes']); return ns[deg % len(ns)] + 12 * (octv + deg // len(ns))
R = np.random.default_rng(3)
def snapS(v): d = .09; tt = t_(d); return norm(bp(noise(d), 1800, 6000) * env_exp(d, .006) + np.sin(2 * np.pi * 180 * tt) * env_exp(d, .018) * .6) * v
def thunk(v): d = .35; tt = t_(d); fr = 70 + 60 * np.exp(-tt / .03); return norm(np.sin(2 * np.pi * np.cumsum(fr) / SR) * env_exp(d, .09) + lp(noise(d), 600) * env_exp(d, .02) * .5) * v
def knife(v): d = .3; tt = t_(d); return norm(hp(noise(d), 4000) * np.sin(np.pi * np.minimum(1, tt / .22)) ** 2 * (tt < .22)) * v
def slide(d, v): tt = t_(d); return norm(bp(noise(d), 700, 5000) * np.sin(np.pi * tt / d) ** 1.5) * v
def felt(v): d = .25; tt = t_(d); return norm(lp(noise(d), 300) * env_exp(d, .04) + np.sin(2 * np.pi * 90 * tt) * env_exp(d, .05)) * v
def tick(f, v): d = .06; tt = t_(d); return norm(np.sin(2 * np.pi * f * tt) * env_exp(d, .01) + hp(noise(d), 3000) * env_exp(d, .002) * .5) * v
def line(d, v): tt = t_(d); return norm(bp(noise(d), 3000, 9000) * np.minimum(1, tt / .05) * np.minimum(1, (d - tt) / .1)) * v
def bell(f, v, d=.9): return norm(sum(a * np.sin(2 * np.pi * f * r * t_(d)) * env_exp(d, tau) for r, a, tau in [(1, 1, .3), (2.76, .4, .12), (5.4, .2, .05)])) * v
ev = json.load(open(sys.argv[1]))['ev']
for e in sorted(ev, key=lambda e: e['t']):
    t, ty = e['t'], e['type']; d = e.get('d', .4); pan = float(R.uniform(-.15, .15))
    if ty == 'line': add(out, line(d, .02), t, 1, 0)
    elif ty == 'block': add(out, snapS(.07), t, 1, pan); add(out, felt(.05), t, 1, pan); (e.get('hi') and add(out, bell(hz(note(t, 2, 2)), .04), t, 1, .1))
    elif ty == 'snap': add(out, snapS(.06), t, 1, 0)
    elif ty == 'knife': add(out, knife(.05), t, 1, .2)
    elif ty == 'thunk': add(out, thunk(.11), t, 1, 0)
    elif ty == 'slide': add(out, slide(d, .03), t, 1, 0)
    elif ty == 'step': add(out, tick(hz(note(t, e.get('i', 0), 2)), .05), t, 1, 0); add(out, snapS(.035), t, 1, 0)
    elif ty == 'tick': add(out, tick(hz(note(t, e.get('i', 0) % 3, 2)), .028), t, 1, -.3 + .06 * e.get('i', 0))
    elif ty == 'fill': add(out, tick(hz(note(t, e.get('i', 0), 2)), .04), t, 1, -.3 + .06 * e.get('i', 0))
    elif ty == 'stop': pass
    elif ty == 'glide': add(out, slide(d, .02), t, 1, .1)
    elif ty == 'row': add(out, snapS(.06), t, 1, -.1 + .05 * e.get('i', 0)); add(out, tick(hz(note(t, e.get('i', 0), 2)), .035), t, 1, 0)
    elif ty == 'land': add(out, felt(.08), t, 1, 0); add(out, bell(hz(note(t, 0, 2)), .05, 1.2), t, 1, 0)
    elif ty == 'wipe': add(out, slide(.4, .04), t, 1, 0)
    elif ty == 'end': add(out, bell(hz(note(t, 0, 2)), .05, 1.6), t, 1, 0)
    else: print('unmapped', ty)
out *= .9; peak = np.abs(out).max(); print('sfx peak', round(peak, 3))
if peak > .98: out *= .98 / peak
with wave.open(sys.argv[3], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype('<i2').tobytes())
print('wrote', sys.argv[3])
