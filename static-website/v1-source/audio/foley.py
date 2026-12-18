"""Foley for the Static Website reel: one restrained family (soft UI ticks, glass taps, paper, air), tuned to the score's chords, from the page's events.
Procedural (no samples). Usage: foley.py <events.json> <harmony.json> <out.wav>   (DUR, LIB in env)"""
import sys, os, json, wave
import numpy as np
sys.path.insert(0, os.path.join(os.environ['LIB'], 'core/audio'))
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, whoosh, thump, click, add
HAR = json.load(open(sys.argv[2])); DUR = float(os.environ['DUR']); N = int(DUR * SR); out = np.zeros((N, 2))
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'foley_helpers.py'), encoding='utf-8').read())
def note(t, deg, octv=1):   # chord tones of the 2.5 s bars
    b = max(0, min(len(HAR) - 1, int(t // 2.5))); ns = sorted(n % 12 + 60 for n in HAR[b]['notes']); return ns[deg % len(ns)] + 12 * (octv + deg // len(ns))
ev = json.load(open(sys.argv[1]))['ev']; R = np.random.default_rng(4)
def tick(f, v): return norm(np.sin(2 * np.pi * f * t_(.06)) * env_exp(.06, .012) + hp(noise(.06), 3000) * env_exp(.06, .002) * .5) * v
def glass(f, v, d=.8): return norm(sum(a * np.sin(2 * np.pi * f * r * t_(d)) * env_exp(d, tau) for r, a, tau in [(1, 1, .28), (2.4, .35, .12), (5.1, .15, .05)])) * v
def snap(v): d = .1; return norm(hp(noise(d), 1800) * env_exp(d, .008) + np.sin(2 * np.pi * 220 * t_(d)) * env_exp(d, .015) * .5) * v
def tap(v): d = .1; tt = t_(d); return norm(np.sin(2 * np.pi * 900 * tt) * env_exp(d, .008) + bp(noise(d), 2000, 6000) * env_exp(d, .004) * .6 + np.sin(2 * np.pi * 140 * tt) * env_exp(d, .02) * .5) * v
def air(d, v, lo=600, hi=5000): x = bp(noise(d), lo, hi); return norm(x * np.sin(np.pi * t_(d) / d) ** 2) * v
def paper(v, d=.5): return norm(bp(noise(d), 1500, 7000) * env_exp(d, .12) * (1 + .6 * np.sin(2 * np.pi * 31 * t_(d)))) * v
def press(v):
    d = 1.0; tt = t_(d); return norm(np.sin(2 * np.pi * 55 * tt) * env_exp(d, .18) + lp(noise(d), 700) * env_exp(d, .04) * .8 + bp(noise(d), 1500, 5000) * env_exp(d, .02) * .3) * v
def scan(v): d = .4; tt = t_(d); return norm(bp(noise(d), 3000, 9000) * np.sin(np.pi * tt / d) ** 2 + np.sin(2 * np.pi * np.cumsum(2400 - 1600 * tt / d) / SR) * .15 * np.sin(np.pi * tt / d)) * v
def low(d, v): tt = t_(d); return norm(lp(noise(d), 160) * np.minimum(1, tt / .8) * np.minimum(1, (d - tt) / .8) + np.sin(2 * np.pi * 41 * tt) * .3) * v
for e in sorted(ev, key=lambda e: e['t']):
    t, ty, g = e['t'], e['type'], e.get('g', 1); pan = float(R.uniform(-.2, .2)); d = e.get('dur', .5)
    if ty == 'air': add(out, air(d, .05, 400, 3000), t, 1, 0)
    elif ty == 'low': add(out, low(d, .05), t, 1, 0)
    elif ty == 'glide': add(out, air(.6, .03, 1500, 7000), t, 1, .3)
    elif ty == 'tick': add(out, tick(hz(note(t, int(t * 5) % 3, 2)), .06 * g), t, 1, .15)
    elif ty == 'tap': add(out, tap(.1 * g), t, 1, pan); add(out, blip(hz(note(t, 1, 2)), .1, .03), t + .01, 1, pan)
    elif ty == 'whoosh': add(out, air(d, .07, 300, 3500), t, 1, 0)
    elif ty == 'mark': add(out, tick(hz(note(t, 0, 2)) * 1.06, .07), t, 1, .2); add(out, snap(.03), t, 1, .2)
    elif ty == 'scan': add(out, scan(.07), t, 1, 0)
    elif ty == 'paper': add(out, paper(.04, .7), t, 1, -.1)
    elif ty == 'snap': add(out, snap(.045), t, 1, pan); add(out, tick(hz(note(t, int(t * 7) % 3, 2)), .03), t, 1, pan)
    elif ty == 'lift': add(out, air(.7, .06, 500, 4000), t, 1, 0)
    elif ty == 'flip': add(out, swish(.22, .05), t - .05, 1, .2); add(out, glass(hz(note(t, e.get('i', 0), 2)), .06), t + .02, 1, -.2 + .13 * e.get('i', 0))
    elif ty == 'open': add(out, air(d, .07, 300, 2500), t, 1, 0); add(out, glass(hz(note(t, 0, 1)), .05, 1.4), t + .4, 1, 0)
    elif ty == 'glass': add(out, glass(hz(note(t, e.get('i', 0) + 2, 2)), .1, 1.1), t, 1, -.15 + .15 * e.get('i', 0))
    elif ty == 'spread': [add(out, tick(hz(note(t, k, 2)), .035), t + k * .07, 1, -.3 + .15 * k) for k in range(5)]
    elif ty == 'turn': add(out, air(1.0, .03, 800, 4000), t, 1, .2)
    elif ty == 'swish': add(out, swish(.3, .05 * g), t, 1, pan)
    elif ty == 'swipe': add(out, swish(.35, .05), t, 1, -.3)
    elif ty == 'scroll': add(out, air(d, .022, 2000, 8000), t, 1, .1)
    elif ty == 'shine': add(out, glass(hz(note(t, 2, 3)), .035, 1.2), t + .3, 1, .3)
    elif ty == 'reflow': [add(out, snap(.03), t + k * d / 6, 1, -.3 + .1 * k) for k in range(6)]
    elif ty == 'click': add(out, snap(.05), t, 1, 0); add(out, blip(hz(note(t, 2, 2)), .08, .03), t, 1, 0)
    elif ty == 'key': add(out, key(.045 * (.8 + .4 * R.random())), t, 1, -.1 + .02 * e.get('i', 0))
    elif ty == 'strike': add(out, swish(.18, .05), t, 1, 0)
    elif ty == 'dive': add(out, air(.45, .09, 200, 4000), t, 1, 0)
    elif ty == 'cut': add(out, tick(hz(note(t, e.get('i', 0), 2)), .05), t, 1, -.2 + .13 * e.get('i', 0)); add(out, air(.15, .03, 3000, 9000), t, 1, 0)
    elif ty == 'press': add(out, press(.22), t, 1, 0); add(out, paper(.04, .4), t, 1, 0)
    elif ty == 'paperlift': add(out, paper(.05, .8), t, 1, 0); add(out, air(.8, .05, 300, 3000), t, 1, 0)
    elif ty == 'chime': add(out, glass(hz(note(t, 0, 2)), .07, 1.5), t, 1); add(out, glass(hz(note(t, 2, 2)), .05, 1.5), t + .1, 1)
    else: print('unmapped', ty)
out *= .9; peak = np.abs(out).max(); print('sfx peak', round(peak, 3))
if peak > .98: out *= .98 / peak
with wave.open(sys.argv[3], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype('<i2').tobytes())
print('wrote', sys.argv[3])
