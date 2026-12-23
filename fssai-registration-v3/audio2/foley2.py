"""v2 foley: one designed family for the UI (soft ticks, glass taps, paper, felt thumps), all in the score's key, from the page's events.
Reuses the synth helpers of audio/foley.py (procedural, no samples). Usage: foley2.py <events.json> <harmony.json> <out.wav>   (DUR in env)"""
import sys, os, json, wave
import numpy as np
sys.path.insert(0, os.path.join(os.environ['LIB'], 'core/audio'))
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, whoosh, thump, click, step, add, ding, pop
HAR = json.load(open(sys.argv[2])); DUR = float(os.environ['DUR']); N = int(DUR * SR); out = np.zeros((N, 2))
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio', 'foley.py'), encoding='utf-8').read()
exec(src[src.index('hz = lambda'):src.index('for e in sorted(ev')])   # marimba, bell, blip, poppy, rise, swish, key, stampS, slam, coin, lockS, wrong, note…
ev = json.load(open(sys.argv[1]))['ev']
R = np.random.default_rng(9)
def tick(f, v): return norm(np.sin(2 * np.pi * f * t_(.06)) * env_exp(.06, .012) + hp(noise(.06), 3000) * env_exp(.06, .002) * .5) * v
def glass(f, v): return norm(sum(a * np.sin(2 * np.pi * f * r * t_(.7)) * env_exp(.7, tau) for r, a, tau in [(1, 1, .25), (2.4, .4, .12), (5.1, .2, .05)])) * v
def paper(v): d = .28; return norm(bp(noise(d), 1200, 7000) * np.sin(np.pi * t_(d) / d) ** 1.2 * env_exp(d, .18)) * v
def snap(v): d = .12; return norm(hp(noise(d), 1500) * env_exp(d, .01) + np.sin(2 * np.pi * 180 * t_(d)) * env_exp(d, .02) * .6) * v
for e in sorted(ev, key=lambda e: e['t']):
    t, ty, k = e['t'], e['type'], e.get('k', 0); pan = float(R.uniform(-.25, .25))
    if ty == 'pop': g = 1.25 if e.get('big') else 1.0; add(out, marimba(hz(note(t, k % 7, 0)), .5, .2 * g), t, 1, pan); add(out, poppy(420 + 30 * (k % 7), 1250, .11, .09 * g), t, 1, pan)
    elif ty == 'tick': add(out, tick(hz(note(t, k % 5, 1)), .09), t, 1, .15); add(out, blip(hz(note(t, k % 5, 2)), .08, .035), t, 1, .15)
    elif ty == 'tile': add(out, snap(.07), t, 1, pan); add(out, glass(hz(note(t, k % 4, 1)), .07), t + .03, 1, pan); add(out, swish(.22, .035), t - .12, 1, pan)
    elif ty == 'draw': d = e.get('d', .4); add(out, norm(bp(noise(d), 3000, 9000) * np.sin(np.pi * t_(d) / d) ** 2) * .025, t, 1, .2)
    elif ty == 'stamp': add(out, stampS(.55), t, 1); add(out, thump(.22, 80), t, 1)
    elif ty == 'seal': add(out, stampS(.25), t, 1, .25); add(out, glass(hz(note(t, 2, 2)), .06), t + .05, 1, .25)
    elif ty == 'slide': add(out, paper(.08), t, 1, .2)
    elif ty == 'paper': add(out, paper(.06), t, 1, .25)
    elif ty == 'swish': add(out, swish(.3, .045), t, 1, pan)
    elif ty == 'whoosh': add(out, whoosh(.55 if e.get('big') else .45, .2 if e.get('big') else .15), t, 1, 0)
    elif ty == 'knife': d = .2; add(out, norm(hp(noise(d), 5000) * np.sin(np.pi * t_(d) / d) ** 3) * .06, t, 1, -.2); add(out, snap(.05), t + .18, 1, -.2)
    elif ty == 'morph': add(out, rise(.5, .05, 600, 3000), t, 1)
    elif ty == 'expand': add(out, whoosh(.4, .12), t, 1); add(out, glass(hz(note(t, 0, 1)), .05), t + .35, 1)
    elif ty == 'thunk': add(out, thump(.3, 62 + 4 * k), t, 1); add(out, snap(.05), t, 1)
    elif ty == 'type': [add(out, key(.04), t + i * .05, 1, .2) for i in range(8)]
    elif ty == 'riser': pass   # in the score
    elif ty == 'hit': add(out, thump(.45, 60), t, 1); add(out, glass(hz(note(t, 0, 2)), .14), t, 1); add(out, glass(hz(note(t, 2, 2)), .09), t + .06, 1)
    elif ty == 'toggle': add(out, snap(.06), t, 1, .2); add(out, blip(hz(note(t, k % 3 + 1, 2)), .08, .05), t + .02, 1, .2)
    elif ty == 'toggleOff': add(out, snap(.08), t, 1); add(out, blip(hz(note(t, 0, 1)) * .94, .1, .05), t + .02, 1)
    elif ty == 'error': add(out, wrong(.12), t, 1)
    elif ty == 'lock': add(out, lockS(.1), t, 1, -.2); add(out, lockS(.08), t, 1, .2)
    elif ty == 'ping': add(out, glass(hz(note(t, 2, 2)), .08), t, 1, -.2)
    elif ty == 'rise': add(out, rise(.4, .03, 600, 2600), t, 1)
    elif ty == 'bars': [add(out, tick(hz(note(t, i, 1)), .06), t + i * .12, 1, -.2 + .1 * i) for i in range(4)]
    elif ty == 'chime': add(out, glass(hz(note(t, 0, 2)), .09), t, 1); add(out, glass(hz(note(t, 2, 2)), .07), t + .08, 1)
    elif ty == 'ding': add(out, glass(hz(note(t, 1, 2)), .08), t, 1, .2)
    elif ty == 'click': add(out, snap(.07), t, 1)
    elif ty == 'shimmer': [add(out, glass(hz(note(t, i, 2)), .035), t + i * .09, 1, -.3 + .2 * i) for i in range(4)]
    elif ty == 'brand': add(out, thump(.3, 70), t, 1); add(out, glass(hz(note(t, 0, 1)), .09), t, 1); add(out, glass(hz(note(t, 2, 2)), .06), t + .1, 1)
    elif ty == 'key': add(out, key(.07), t, 1, .25)
    elif ty == 'send': add(out, snap(.07), t, 1, .2); add(out, swish(.3, .06), t + .05, 1, .2); add(out, glass(hz(note(t, 2, 2)), .07), t + .18, 1, .2)
out *= .9; peak = np.abs(out).max(); print('sfx peak', round(peak, 3))
if peak > .98: out *= .98 / peak
with wave.open(sys.argv[3], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype('<i2').tobytes())
print('wrote', sys.argv[3])
