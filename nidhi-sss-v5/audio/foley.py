"""Foley for NIDHI v3 — dry print sounds, no reverb: letterpress clack, ruling-pen tss, guillotine snick, paper slap, stamp, numeral thunk. python -I foley.py <events.json> <out.wav>"""
import sys, json, wave
import numpy as np
from scipy.signal import butter, sosfilt
SR = 48000; D = json.load(open(sys.argv[1])); N = int(D['dur'] * SR); out = np.zeros((N, 2)); R = np.random.default_rng(5)
tt = lambda d: np.arange(int(d * SR)) / SR
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f): return sosfilt(butter(2, f, 'low', fs=SR, output='sos'), x)
def hp(x, f): return sosfilt(butter(2, f, 'high', fs=SR, output='sos'), x)
nz = lambda d: R.standard_normal(int(d * SR))
def add(x, t, g, pan=0.):
    i = max(0, int(t * SR))
    if i >= N: return
    x = x[:N - i]; out[i:i + len(x), 0] += x * g * (1 - max(0, pan)); out[i:i + len(x), 1] += x * g * (1 + min(0, pan))
def clack(f=2400): t = tt(.07); return bp(nz(.07), f * .5, f * 1.7) * np.exp(-t / .008) + .5 * np.sin(2 * np.pi * 180 * t) * np.exp(-t / .02)
def thunk(f=62, d=.35): t = tt(d); return np.sin(2 * np.pi * np.cumsum(f + 70 * np.exp(-t / .025)) / SR) * np.exp(-t / .09) + .3 * lp(nz(d), 700) * np.exp(-t / .02)
def tone(f, d=.6, tau=.18): t = tt(d); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / .05)) * np.exp(-t / tau) * np.minimum(1, t / .003)
def whoosh(d, lo=300, hi=5000): t = tt(d); return bp(nz(d), lo, hi) * np.sin(np.pi * t / d) ** 2
SC = [523, 587, 659, 784, 880, 988, 1175]
for e in D['ev']:
    t, k, i, d = e['t'], e['type'], e.get('i', 0), e.get('d', .4)
    if k == 'thunk': add(thunk(), t, .5); add(clack(1600), t, .25)
    elif k == 'clack': add(clack(2200 + 90 * (i % 5)), t, .3, .15 * ((i % 3) - 1))
    elif k == 'tss': tm = tt(d); add(hp(nz(d), 5000) * np.minimum(1, tm / .02) * np.minimum(1, (d - tm) / .04) * .5, t, .18)
    elif k == 'snick': add(clack(4200), t, .3); add(tone(2400, .25, .05), t, .06)
    elif k == 'slap': add(whoosh(.45, 400, 6000), t, .2); add(thunk(90, .25), t + .38, .35); add(lp(nz(.15), 2500) * np.exp(-tt(.15) / .04), t + .38, .25)
    elif k == 'stamp': add(thunk(55, .5), t, .75); add(clack(900), t, .4); add(lp(nz(.2), 1500) * np.exp(-tt(.2) / .05), t, .3)
    elif k == 'impact': g = 1.0 if e.get('big') else .7; add(thunk(40, 1.8), t, .8 * g); add(whoosh(.5, 80, 3000), t - .08, .15 * g); add(tone(1760, 1.2, .5), t + .02, .06)
    elif k == 'hit': add(thunk(48, 1.0), t, .7)
    elif k == 'rise': rd = max(d, .26) if d > .5 else .26; rd = d; add(bp(nz(rd), 400, 8000) * (tt(rd) / rd) ** 2, t, .15)
    elif k == 'whoosh': add(whoosh(d, 200, 6000), t - d * .3, .16)
    elif k == 'tick': add(clack(3200 + 160 * (i % 6)), t, .1, .3 * ((i % 3) - 1))
    elif k == 'ping': add(tone(SC[min(6, i * 2)] * 2, .7, .22), t, .1)
    elif k == 'bling': add(tone(2093, 1.0, .35), t, .08); add(tone(2637, 1.0, .3), t + .04, .06)
    elif k == 'brand': add(thunk(52, .9), t, .45); add(tone(1175, 1.2, .5), t, .08)
    elif k == 'buzz': add(lp(nz(.3), 900) * np.minimum(1, tt(.3) / .03) * np.exp(-tt(.3) / .2), t, .15)
    elif k == 'key': add(clack(2800 + 120 * i), t, .2)
    elif k == 'glide': tm = tt(d); f = 440 * 2 ** (tm / d * 1.0); add(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, tm / .05) * np.minimum(1, (d - tm) / .05), t, .1)
out = np.tanh(out * .9) * .6
with wave.open(sys.argv[2], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype('<i2').tobytes())
print('sfx', len(D['ev']), 'events')
