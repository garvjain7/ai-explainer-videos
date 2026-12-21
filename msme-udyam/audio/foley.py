"""Foley for MSME Udyam (Dimensional Editorial): soft material sounds — clay blocks, paper slab, seal press, door swing,
stone rise, lock click, ticks, scan, stamp, bubble pop, key taps. Procedural, dry with a short room.
Usage: foley.py <events.json> <harmony.json> <out.wav>   (DUR, LIB in env)"""
import sys, os, json, wave
import numpy as np
sys.path.insert(0, os.path.join(os.environ['LIB'], 'core/audio'))
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, add
HAR = json.load(open(sys.argv[2])); DUR = float(os.environ['DUR']); N = int(DUR * SR); out = np.zeros((N, 2))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def note(t, deg, octv=1):
    b = max(0, min(len(HAR) - 1, int(t // 2.4))); ns = sorted(n % 12 + 60 for n in HAR[b]['notes']); return ns[deg % len(ns)] + 12 * (octv + deg // len(ns))
R = np.random.default_rng(5)
def room(x, amt=.18):
    d = np.zeros(len(x) + int(.25 * SR)); d[:len(x)] = x
    for dl, g in ((.031, .5), (.047, .35), (.071, .25), (.113, .15)): i = int(dl * SR); d[i:i + len(x)] += x * g * amt * 3
    return d
def thud(v, f=85): d = .3; tt = t_(d); fr = f + 50 * np.exp(-tt / .03); return norm(np.sin(2 * np.pi * np.cumsum(fr) / SR) * env_exp(d, .07) + lp(noise(d), 500) * env_exp(d, .02) * .6) * v
def click(v, f=2500): d = .05; return norm(bp(noise(d), f * .6, f * 1.6) * env_exp(d, .006)) * v
def paper(v): d = .35; tt = t_(d); return norm(bp(noise(d), 900, 6000) * (np.sin(np.pi * tt / d) ** 2) * (1 + .5 * np.sin(2 * np.pi * 23 * tt))) * v
def whoosh(d, v): tt = t_(d); return norm(bp(noise(d), 300, 3500) * np.sin(np.pi * tt / d) ** 2) * v
def bell(f, v, d=1.0): return norm(sum(a * np.sin(2 * np.pi * f * r * t_(d)) * env_exp(d, tau) for r, a, tau in [(1, 1, .35), (2.76, .35, .12), (5.4, .15, .05)])) * v
def shimmer(d, v): tt = t_(d); return norm(sum(np.sin(2 * np.pi * f * tt) for f in (1760, 2217, 2637, 3520)) * (tt / d) ** 1.5 * np.minimum(1, (d - tt) / .1)) * v
def door(v): d = .9; tt = t_(d); return norm(lp(noise(d), 400) * np.sin(np.pi * tt / d) + np.sin(2 * np.pi * (60 + 30 * tt) * tt) * .4 * np.sin(np.pi * tt / d)) * v
def pop_(v): d = .18; tt = t_(d); fr = 300 + 500 * tt / d; return norm(np.sin(2 * np.pi * np.cumsum(fr) / SR) * env_exp(d, .05)) * v
ev = json.load(open(sys.argv[1]))['ev']
for e in sorted(ev, key=lambda e: e['t']):
    t, ty, d = e['t'], e['type'], e.get('d', .5); i = e.get('i', 0); pan = float(R.uniform(-.2, .2))
    if ty == 'block': add(out, room(thud(.09, 80 + i * 6)), t, 1, -.3 + .12 * i); add(out, click(.02, 1800), t, 1, 0)
    elif ty == 'tile': add(out, room(click(.03, 3000)), t, 1, -.3 + .15 * i)
    elif ty == 'chime': add(out, room(bell(hz(note(t, 2 if e.get('hi') else 0, 2)), .05)), t, 1, .1)
    elif ty == 'whoosh': add(out, whoosh(d, .05), t, 1, pan)
    elif ty == 'paper': add(out, room(paper(.05)), t, 1, pan); add(out, thud(.05, 120), t + .05, 1, 0)
    elif ty == 'seal': add(out, room(thud(.07, 140)), t, 1, 0); add(out, click(.03, 1200), t, 1, 0)
    elif ty == 'tip': add(out, whoosh(.5, .03), t - .05, 1, 0); add(out, room(thud(.08, 70)), t + .45, 1, 0)
    elif ty == 'shimmer': add(out, shimmer(d, .015), t, 1, 0)
    elif ty == 'door': add(out, room(door(.08)), t, 1, 0)
    elif ty == 'rise': add(out, room(thud(.06, 75 + i * 8)), t + .15, 1, -.4 + .27 * i); add(out, whoosh(.3, .02), t - .1, 1, -.4 + .27 * i)
    elif ty == 'lock': add(out, room(click(.06, 2200)), t, 1, -.15); add(out, click(.04, 3500), t + .04, 1, -.15)
    elif ty == 'tick': add(out, click(.03, 3200), t, 1, 0)
    elif ty == 'expand': add(out, whoosh(d, .03), t, 1, 0); add(out, room(thud(.05, 60)), t + d * .8, 1, 0)
    elif ty == 'lines': [add(out, click(.02, 2600 + k * 200), t + k * .07, 1, -.3 + .1 * k) for k in range(6)]
    elif ty == 'thud': add(out, room(thud(.11, 65)), t + .3, 1, -.2); add(out, whoosh(.4, .03), t - .1, 1, -.2)
    elif ty == 'scan': tt = t_(d); add(out, norm(np.sin(2 * np.pi * (800 + 1200 * tt / d) * tt) * np.sin(np.pi * tt / d)) * .015, t, 1, 0)
    elif ty == 'plate': add(out, room(click(.04, 1500)), t, 1, .2); add(out, thud(.03, 160), t, 1, .2)
    elif ty == 'route': add(out, shimmer(d, .012), t, 1, .1)
    elif ty == 'stamp': add(out, room(thud(.12, 90), .25), t, 1, 0); add(out, click(.04, 1400), t, 1, 0)
    elif ty == 'drop': add(out, whoosh(.5, .03), t, 1, 0)
    elif ty == 'hit': add(out, room(thud(.13, 55), .3), t, 1, 0); add(out, room(bell(hz(note(t, 0, 2)), .05, 1.6)), t, 1, 0)
    elif ty == 'pop': add(out, room(pop_(.06)), t, 1, 0)
    elif ty == 'type': [add(out, click(.02, 2800 + 300 * (k % 3)), t + k * .11, 1, -.1 + .05 * k) for k in range(int(d / .11))]
    elif ty == 'key': add(out, room(click(.06, 1900 + i * 150)), t, 1, -.2 + .13 * i); add(out, thud(.04, 150), t, 1, 0)
    elif ty == 'end': add(out, room(bell(hz(note(t, 0, 2)), .05, 2.0)), t, 1, 0)
    else: print('unmapped', ty)
out *= .9; peak = np.abs(out).max(); print('sfx peak', round(peak, 3))
if peak > .98: out *= .98 / peak
with wave.open(sys.argv[3], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype('<i2').tobytes())
print('wrote', sys.argv[3])
