"""Original score, synthesised here (no samples). 100 bpm: warm open, tense minor passage for the problems, confident from Elbow Grease,
one held chord under the end card. Usage: python -I compose.py <out.wav>"""
import sys, wave
import numpy as np
SR = 48000; DUR = 50.53; N = int(DUR * SR); out = np.zeros((N, 2)); R = np.random.default_rng(23)
B = 60 / 100
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
tt = lambda d: np.arange(int(d * SR)) / SR
def add(x, t, g=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i < 0: return
    x = x[:N - i]; out[i:i + len(x), 0] += x * g * (1 - max(0, pan)); out[i:i + len(x), 1] += x * g * (1 + min(0, pan))
def pluck(m, d=.55): t = tt(d); f = hz(m); return (np.sin(2*np.pi*f*t) + .35*np.sin(4*np.pi*f*t)*np.exp(-t/.08) + .15*np.sin(6*np.pi*f*t)*np.exp(-t/.04)) * np.exp(-t/.2) * np.minimum(1, t/.004)
def bass(m, d): t = tt(d); f = hz(m); return (np.sin(2*np.pi*f*t) + .25*np.sin(4*np.pi*f*t)) * np.minimum(1, t/.02) * np.exp(-t/(d*.8)) * np.minimum(1, (d-t)/.05)
def pad(ms, d): t = tt(d); x = sum(np.sin(2*np.pi*hz(m)*t) + .5*np.sin(2*np.pi*hz(m)*1.005*t) for m in ms); return x/len(ms) * np.minimum(1, t/.6) * np.minimum(1, (d-t)/.7)
def kick(): t = tt(.35); return np.sin(2*np.pi*np.cumsum(46 + 85*np.exp(-t/.03))/SR) * np.exp(-t/.11)
def noise(d, k): t = tt(d); x = np.diff(np.diff(R.standard_normal(len(t)), prepend=0), prepend=0); return x/np.abs(x).max() * np.exp(-t/k)
WARM = [(53, [65, 69, 72, 76]), (50, [65, 69, 72, 74]), (46, [65, 70, 74, 77]), (48, [64, 67, 72, 76])]      # F  Dm  Bb  C
TENSE = [(50, [62, 65, 69, 74]), (46, [62, 65, 70, 74]), (43, [62, 67, 70, 74]), (45, [61, 64, 69, 73])]     # Dm Bb Gm A
PAT = [0, 2, 1, 3, 2, 3, 1, 2]
beat = 0
while beat * B < DUR:
    t = beat * B; bar = beat // 4; b = beat % 4
    tense = 3.2 <= t < 15.9; conf = 25.3 <= t < 44.0; end = t >= 47.0; drop = 7.6 <= t < 9.3
    root, ch = (TENSE if tense else WARM)[bar % 4]
    if b == 0 and not end: add(pad([c - 12 for c in ch[:3]], min(4*B + .3, DUR - t)), t, .15 if tense else .10)
    if end or drop: beat += 1; continue
    if tense:
        add(pluck(ch[PAT[(b*2) % 8]] - 12), t, .15, -.25)
        if b % 2 == 0: add(bass(root - 12, 1.6*B), t, .30)
        add(noise(.04, .006), t + B/2, .045, .3)
    else:
        for s in range(2): add(pluck(ch[PAT[(b*2+s) % 8]] + (12 if conf and s else 0)), t + s*B/2, .15, -.3 if s else .3)
        if b in (0, 2) or conf: add(kick(), t, .34 if conf else .28)
        add(noise(.05, .012), t + B/2, .06, .25)
        if b in (1, 3) and conf: add(noise(.12, .03), t, .045, -.1)
        if b in (0, 2): add(bass(root - 12, B*1.5), t, .26)
    beat += 1
add(pad([53, 60, 65, 69, 72], DUR - 46.9), 46.9, .2)
for i, m in enumerate([65, 69, 72, 77, 81, 84]): add(pluck(m, 1.3), 47.3 + i*.14, .2, -.4 + .16*i)
add(pluck(84, 1.2), 49.46, .16)
fo = int(.7*SR); out[-fo:] *= np.linspace(1, 0, fo)[:, None]
out *= .7 / np.abs(out).max()
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype('<i2').tobytes())
print('score', DUR)
