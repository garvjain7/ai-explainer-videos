"""Sound effects from the film's own events: print-shop and product sounds, procedural. python -I foley.py <events.json> <out.wav>"""
import sys, json, wave
import numpy as np
SR = 48000; D = json.load(open(sys.argv[1])); N = int(D['dur'] * SR); out = np.zeros((N, 2)); R = np.random.default_rng(3)
tt = lambda d: np.arange(int(d * SR)) / SR
def band(d, lo, hi):
    n = int(d*SR); f = np.fft.rfft(R.standard_normal(n)); fr = np.fft.rfftfreq(n, 1/SR); f[(fr < lo) | (fr > hi)] = 0; x = np.fft.irfft(f, n); return x/(np.abs(x).max() or 1)
def add(x, t, g, pan=0.0):
    i = max(0, int(t*SR))
    if i >= N: return
    x = x[:N-i]; out[i:i+len(x), 0] += x*g*(1-max(0, pan)); out[i:i+len(x), 1] += x*g*(1+min(0, pan))
def click(f=2600): t = tt(.06); return band(.06, f*.6, f*1.6)*np.exp(-t/.007)
def thud(f=80, d=.35): t = tt(d); return np.sin(2*np.pi*np.cumsum(f + 60*np.exp(-t/.03))/SR)*np.exp(-t/.08) + .4*band(d, 100, 700)*np.exp(-t/.025)
def whoosh(d=.45, lo=300, hi=4000): t = tt(d); return band(d, lo, hi)*np.sin(np.pi*t/d)**2
def tone(f, d=.3, tau=.08): t = tt(d); return (np.sin(2*np.pi*f*t) + .25*np.sin(2*np.pi*f*2.76*t)*np.exp(-t/.03))*np.exp(-t/tau)*np.minimum(1, t/.003)
SC = [587, 659, 740, 880, 988, 1175, 1319, 1480, 1760]
for e in D['ev']:
    t, k, i, d = e['t'], e['type'], e.get('i', 0), e.get('d', .45)
    if k == 'whoosh': add(whoosh(d), t, .10, float(R.uniform(-.3, .3)))
    elif k == 'rise': add(whoosh(.9, 100, 900), t, .12); add(thud(60), t+.55, .15)
    elif k == 'snap': add(click(), t, .16); add(thud(150, .15), t, .07)
    elif k == 'tick': add(click(3400), t, .12, -.3+.2*i)
    elif k == 'thunk': add(thud(75), t, .28); add(click(1500), t, .08)
    elif k == 'slam': add(whoosh(.3), t-.1, .1); add(thud(55, .5), t+.22, .45)
    elif k == 'slice': add(whoosh(.18, 3000, 12000), t, .22)
    elif k == 'fall': add(whoosh(.55, 150, 1500), t, .12); add(thud(65), t+.45, .14)
    elif k == 'lift': add(tone(587, .6, .25), t, .08); add(tone(880, .6, .25), t+.09, .08)
    elif k == 'count': [add(click(2200 + 90*j), t + j*.05, .06) for j in range(int(d/.05))]
    elif k == 'coin': add(tone(SC[i % 9]*2, .18, .04), t, .05, -.4+.11*i)
    elif k == 'power': add(tone(659, .5, .18), t, .09); add(tone(988, .6, .2), t+.1, .09)
    elif k == 'thud': add(thud(90), t, .3)
    elif k == 'belt': add(whoosh(d, 80, 600), t, .12); [add(click(900), t + j*.12, .07) for j in range(int(d/.12))]
    elif k == 'stamp': add(thud(95, .4), t, .42); add(band(.08, 400, 3000)*np.exp(-tt(.08)/.02), t, .2)
    elif k == 'break': add(whoosh(.8, 200, 6000), t-.2, .14); add(thud(48, .7), t+.05, .4); add(tone(1175, .9, .35), t+.55, .08)
    elif k == 'check': add(click(2800), t, .1); add(tone(SC[i+1], .25, .06), t+.02, .08)
    elif k == 'paper': add(band(.25, 900, 7000)*np.sin(np.pi*tt(.25)/.25)**2, t, .09, float(R.uniform(-.3, .3)))
    elif k == 'ping': add(tone(SC[i % 9], .3, .09), t, .07, -.5+.12*i)
    elif k == 'brand': add(tone(587, .9, .35), t, .09); add(tone(880, .9, .35), t+.06, .07); add(tone(1175, .9, .3), t+.12, .06)
out *= min(1, .8/(np.abs(out).max() or 1))
with wave.open(sys.argv[2], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype('<i2').tobytes())
print('foley', len(D['ev']), 'events')
