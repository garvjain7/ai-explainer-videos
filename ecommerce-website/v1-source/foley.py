"""Foley for the e-commerce commercial: restrained, one family (glass taps, soft UI ticks, air), tuned to the score's chords, from the page's events.
Procedural (no samples). Usage: foley.py <events.json> <harmony.json> <out.wav>   (DUR, LIB in env)"""
import sys, os, json, wave
import numpy as np
sys.path.insert(0, os.path.join(os.environ['LIB'], 'core/audio'))
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, whoosh, thump, click, step, add, ding, pop
HAR = json.load(open(sys.argv[2])); DUR = float(os.environ['DUR']); N = int(DUR * SR); out = np.zeros((N, 2))
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'foley_helpers.py'), encoding='utf-8').read())
ev = json.load(open(sys.argv[1]))['ev']; R = np.random.default_rng(4)
def tick(f, v): return norm(np.sin(2 * np.pi * f * t_(.06)) * env_exp(.06, .012) + hp(noise(.06), 3000) * env_exp(.06, .002) * .5) * v
def glass(f, v, d=.7): return norm(sum(a * np.sin(2 * np.pi * f * r * t_(d)) * env_exp(d, tau) for r, a, tau in [(1, 1, .25), (2.4, .4, .12), (5.1, .2, .05)])) * v
def snap(v): d = .12; return norm(hp(noise(d), 1500) * env_exp(d, .01) + np.sin(2 * np.pi * 180 * t_(d)) * env_exp(d, .02) * .6) * v
def tap(v): d = .1; tt = t_(d); return norm(np.sin(2 * np.pi * 900 * tt) * env_exp(d, .008) + bp(noise(d), 2000, 6000) * env_exp(d, .004) * .6 + np.sin(2 * np.pi * 140 * tt) * env_exp(d, .02) * .5) * v
def air(d, v, lo=600, hi=5000): x = bp(noise(d), lo, hi); return norm(x * np.sin(np.pi * t_(d) / d) ** 2) * v
def scan(v): d = .45; tt = t_(d); fr = 1800 - 1200 * tt / d; return norm(np.sin(2 * np.pi * np.cumsum(fr) / SR) * .3 * np.sin(np.pi * tt / d) + bp(noise(d), 3000, 8000) * np.sin(np.pi * tt / d) * .5) * v
def stretch(v): d = .65; tt = t_(d); fr = 90 + 40 * tt / d; x = np.sin(2 * np.pi * np.cumsum(fr * (1 + .02 * np.sin(2 * np.pi * 23 * tt))) / SR); return norm(lp(x, 400) * np.minimum(1, tt / .2) * (1 - tt / d) ** .3 + bp(noise(d), 300, 1200) * .25) * v
def shatter(v):
    d = 1.0; o = np.zeros(int(d * SR))
    for i in range(40):
        a = int(R.uniform(0, .5) ** 1.6 * SR); f = R.uniform(2200, 6500); g = glass(f, R.uniform(.2, 1), .25); g = g[:len(o) - a]; o[a:a + len(g)] += g * np.exp(-a / SR / .3)
    o += hp(noise(d), 2500) * env_exp(d, .08) * 1.2; return norm(o) * v
def crt(v): d = .35; tt = t_(d); fr = 4000 * np.exp(-tt / .08) + 60; return norm(np.sin(2 * np.pi * np.cumsum(fr) / SR) * env_exp(d, .12) * .6 + hp(noise(d), 4000) * env_exp(d, .03) * .4) * v
def drop(v): d = .5; tt = t_(d); fr = 1400 * np.exp(-tt / .2) + 200; return norm(np.sin(2 * np.pi * np.cumsum(fr) / SR) * .25 * env_exp(d, .25) + air(d, 1, 800, 3000) * .6) * v
for e in sorted(ev, key=lambda e: e['t']):
    t, ty, k = e['t'], e['type'], e.get('k', 1); pan = float(R.uniform(-.25, .25))
    if ty == 'glass': add(out, glass(hz(note(t, 2, 2)), .14, 1.2), t, 1, 0); add(out, glass(hz(note(t, 0, 2)), .07, 1.0), t + .02, 1, .1)
    elif ty == 'tap': add(out, tap(.11 * k), t, 1, pan); add(out, blip(hz(note(t, 1, 2)), .1, .035 * k), t + .01, 1, pan)
    elif ty == 'pop': add(out, marimba(hz(note(t, int(t * 3) % 3, 1)), .45, .12 * k), t, 1, pan); add(out, poppy(450, 1200, .1, .05 * k), t, 1, pan)
    elif ty == 'tick': add(out, tick(hz(note(t, int(t * 5) % 3, 2)), .07 * k), t, 1, .15)
    elif ty == 'swish': add(out, swish(.28, .05 * k), t, 1, pan)
    elif ty == 'whoosh': add(out, whoosh(.5, .14 * k), t, 1, 0)
    elif ty == 'expand': add(out, air(.45, .1, 500, 4000), t - .1, 1, 0); add(out, glass(hz(note(t, 0, 2)), .05), t + .3, 1, 0)
    elif ty == 'morph': add(out, rise(.45, .045, 500, 2600), t, 1, 0)
    elif ty == 'rise': add(out, rise(.5, .035, 500, 2400), t, 1, 0)
    elif ty == 'shimmer': [add(out, glass(hz(note(t, i, 2)), .03), t + i * .08, 1, -.3 + .2 * i) for i in range(4)]
    elif ty == 'bars': [add(out, tick(hz(note(t, i, 1)), .055), t + i * .1, 1, -.2 + .1 * i) for i in range(4)]
    elif ty == 'ding': add(out, glass(hz(note(t, 1, 2)), .085), t, 1, .2); add(out, glass(hz(note(t, 2, 2)), .05), t + .07, 1, .2)
    elif ty == 'chime': add(out, glass(hz(note(t, 0, 2)), .08), t, 1); add(out, glass(hz(note(t, 2, 2)), .06), t + .09, 1)
    elif ty == 'slide': add(out, air(.3, .05, 900, 6000), t, 1, .2)
    elif ty == 'scan': add(out, scan(.05), t, 1, -.3 + .2 * (int(t * 20) % 4))
    elif ty == 'brand': add(out, thump(.25, 70), t, 1); add(out, glass(hz(note(t, 0, 1)), .09), t, 1); add(out, glass(hz(note(t, 2, 2)), .06), t + .1, 1)
    elif ty == 'drop': add(out, drop(.08), t, 1, 0)
    elif ty == 'stretch': add(out, stretch(.12), t, 1, 0)
    elif ty == 'shatter': add(out, shatter(.2), t, 1, 0)
    elif ty == 'hit': add(out, thump(.3 * k, 58), t, 1); add(out, glass(hz(note(t, 0, 2)), .07 * k), t, 1)
    elif ty == 'draw': d = .5; add(out, norm(bp(noise(d), 3000, 9000) * np.sin(np.pi * t_(d) / d) ** 2) * .025, t, 1, .2)
    elif ty == 'snap': add(out, snap(.07), t, 1)
    elif ty == 'click': add(out, snap(.05), t, 1, .2); add(out, blip(hz(note(t, 2, 2)), .08, .03), t, 1, .2)
    elif ty == 'toggle': add(out, snap(.055), t, 1, .2); add(out, blip(hz(note(t, int(t * 4) % 3, 2)), .08, .045), t + .02, 1, .2)
    elif ty == 'ping': add(out, glass(hz(note(t, 2, 2)), .08), t, 1, .2)
    elif ty == 'crt': add(out, crt(.09), t, 1, 0)
    elif ty == 'riser': pass   # in the score
    elif ty == 'key': add(out, key(.06), t, 1, .2)
    else: print('unmapped', ty)
out *= .9; peak = np.abs(out).max(); print('sfx peak', round(peak, 3))
if peak > .98: out *= .98 / peak
with wave.open(sys.argv[3], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype('<i2').tobytes())
print('wrote', sys.argv[3])
