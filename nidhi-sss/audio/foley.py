"""Foley from the film's own events (events.json). Interface sounds are soft and short; Nib is 8-bit square. python -I foley.py <events.json> <out.wav>"""
import sys, json, wave
import numpy as np
SR = 48000; D = json.load(open(sys.argv[1])); N = int(D['dur'] * SR); out = np.zeros((N, 2)); R = np.random.default_rng(5)
tt = lambda d: np.arange(int(d * SR)) / SR
def band(d, lo, hi):
    n = int(d*SR); f = np.fft.rfft(R.standard_normal(n)); fr = np.fft.rfftfreq(n, 1/SR); f[(fr < lo) | (fr > hi)] = 0; x = np.fft.irfft(f, n); return x/(np.abs(x).max() or 1)
def add(x, t, g, pan=0.0):
    i = max(0, int(t*SR))
    if i >= N: return
    x = x[:N-i]; out[i:i+len(x), 0] += x*g*(1-max(0, pan)); out[i:i+len(x), 1] += x*g*(1+min(0, pan))
def click(f=2600): t = tt(.05); return band(.05, f*.6, f*1.6)*np.exp(-t/.006)
def thud(f=80, d=.3): t = tt(d); return np.sin(2*np.pi*np.cumsum(f + 60*np.exp(-t/.03))/SR)*np.exp(-t/.07) + .3*band(d, 100, 700)*np.exp(-t/.02)
def whoosh(d=.45, lo=300, hi=4000): t = tt(d); return band(d, lo, hi)*np.sin(np.pi*t/d)**2
def tone(f, d=.3, tau=.08): t = tt(d); return (np.sin(2*np.pi*f*t) + .25*np.sin(2*np.pi*f*2.76*t)*np.exp(-t/.03))*np.exp(-t/tau)*np.minimum(1, t/.003)
def sq(f, d=.08, f2=None): t = tt(d); fr = f if f2 is None else np.linspace(f, f2, len(t)); ph = (np.cumsum(fr)/SR) % 1; return np.where(ph < .5, 1., -1.) * np.exp(-t/(d*.6)) * np.minimum(1, t/.002)
SC = [587, 659, 740, 880, 988, 1175, 1319, 1480, 1760]
for e in D['ev']:
    t, k, i, d = e['t'], e['type'], e.get('i', 0), e.get('d', .45)
    if k == 'jump': add(sq(330, .09, 620), t, .07)
    elif k == 'land': add(sq(260, .08, 120), t, .08); add(thud(110, .15), t, .06)
    elif k == 'tick': add(click(3000 + 120*i), t, .09, -.3 + .2*(i % 4))
    elif k == 'check': add(click(2800), t, .08); add(tone(SC[min(8, i+3)], .25, .07), t+.02, .07, -.3+.2*i)
    elif k == 'stamp': add(thud(90, .4), t, .4); add(band(.08, 400, 3000)*np.exp(-tt(.08)/.02), t, .18); add(tone(784, .5, .2), t+.05, .07)
    elif k == 'whoosh': add(whoosh(d, 200, 5000), t-d*.25, .13, float(R.uniform(-.3, .3)))
    elif k == 'bonk': add(thud(140, .25), t, .22); add(sq(200, .1, 90), t, .05)
    elif k == 'click': add(click(2200), t, .14); add(thud(180, .06), t, .05)
    elif k == 'thud2': add(whoosh(.3, 150, 1500), t-.05, .08)
    elif k == 'drop': add(whoosh(.4, 400, 3000), t, .1); add(sq(900, .25, 200), t, .04)
    elif k == 'toast': add(thud(100, .3), t, .3); add(tone(988, .45, .15), t+.05, .1); add(tone(1319, .45, .15), t+.14, .09)
    elif k == 'seedpop': add(tone(1175, .2, .05), t, .1); add(sq(500, .12, 900), t, .05)
    elif k == 'plant': add(thud(70, .3), t, .22); add(band(.15, 300, 2500)*np.exp(-tt(.15)/.03), t, .12); add(sq(700, .1, 300), t, .05)
    elif k == 'grow': add(sq(SC[i % 9]*.5, .12), t, .05, .0); add(tone(SC[i % 9], .25, .08), t, .05)
    elif k == 'sparkle': [add(tone(SC[(j*2+2) % 9]*2, .2, .05), t + j*.06, .045, -.4+.16*j) for j in range(6)]
    elif k == 'gate': add(tone(SC[i+3], .3, .1), t, .09, -.3+.3*i); add(click(3200), t, .09)
    elif k == 'tape': add(thud(60, .5), t, .45); add(whoosh(.25, 600, 4000), t-.15, .12); add(band(.12, 200, 2500)*np.exp(-tt(.12)/.03), t, .15)
    elif k == 'hit': add(thud(50, .8), t, .5); add(whoosh(.4, 150, 3000), t-.28, .13)
    elif k == 'ping': add(tone(SC[i % 9], .35, .1), t, .08, -.4+.12*i)
    elif k == 'pixelwipe': add(whoosh(.45, 600, 9000), t, .12); [add(sq(400 + 120*j, .05), t + j*.035, .035, -.4 + .1*j) for j in range(8)]
    elif k == 'pixelin': add(whoosh(.5, 400, 6000), t - .1, .1); [add(sq(1200 - 90*j, .05), t - .3 + j*.04, .03) for j in range(7)]
    elif k == 'snap': add(click(1800), t, .15); add(thud(150, .12), t, .1); add(tone(SC[i+1], .15, .05), t, .05)
    elif k == 'unlock': add(click(1500), t, .12); add(tone(1175, .3, .1), t+.04, .09); add(tone(1760, .3, .1), t+.1, .07)
    elif k == 'splash': add(band(.3, 800, 6000)*np.sin(np.pi*tt(.3)/.3)**2, t, .08)
    elif k == 'sweep': add(whoosh(.5, 800, 6000), t, .08)
    elif k == 'launch': add(whoosh(.5, 300, 7000), t-.1, .14); add(thud(80, .4), t+.15, .22); [add(tone(SC[(j*2) % 9]*2, .25, .06), t + .2 + j*.05, .05, -.5+.14*j) for j in range(8)]
    elif k == 'plantflag': add(thud(95, .3), t, .24); add(tone(880, .4, .15), t+.04, .07)
    elif k == 'buzz': add(sq(110, .3), t, .08); add(thud(70, .3), t, .12)
    elif k == 'paper': add(band(.2, 900, 7000)*np.sin(np.pi*tt(.2)/.2)**2, t, .09, float(R.uniform(-.3, .3)))
    elif k == 'chime': add(tone(988, .6, .25), t, .09); add(tone(1319, .6, .25), t+.08, .08); add(tone(1760, .6, .25), t+.16, .06)
    elif k == 'brand': add(tone(587, .9, .35), t, .09); add(tone(880, .9, .35), t+.06, .07); add(tone(1175, .9, .3), t+.12, .06)
    elif k == 'scan': [add(click(2400 + 300*j), t + j*.2, .07) for j in range(3)]
    elif k == 'polish': add(whoosh(.3, 2000, 9000), t, .08); add(tone(SC[i+4], .3, .1), t+.28, .06)
    elif k == 'send': add(whoosh(.7, 400, 5000), t, .12); [add(click(1500), t + j*.1, .05) for j in range(7)]
    elif k == 'tie': add(band(.2, 500, 4000)*np.sin(np.pi*tt(.2)/.2)**2, t, .08); add(tone(880, .3, .1), t+.2, .06)
    elif k == 'key': add(click(2000 + 150*i), t, .14); add(thud(220, .05), t, .06)
out *= min(1, .8/(np.abs(out).max() or 1))
with wave.open(sys.argv[2], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype('<i2').tobytes())
print('foley', len(D['ev']), 'events')
