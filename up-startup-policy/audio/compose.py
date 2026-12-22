"""Original score, 108 bpm, D major: marimba ostinato, soft kick, ticking hats, round bass. Follows the film's sections.
Usage: python -I compose.py <out.wav>"""
import sys, wave
import numpy as np
SR = 48000; DUR = 41.5; N = int(DUR * SR); out = np.zeros((N, 2)); R = np.random.default_rng(11)
BPM = 108; B = 60 / BPM
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def add(x, t, g=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i < 0: return
    x = x[:N - i]; out[i:i + len(x), 0] += x * g * (1 - max(0, pan)); out[i:i + len(x), 1] += x * g * (1 + min(0, pan))
tt = lambda d: np.arange(int(d * SR)) / SR
def marimba(m, d=.5): t = tt(d); f = hz(m); return (np.sin(2*np.pi*f*t)*np.exp(-t/.16) + .28*np.sin(2*np.pi*f*3.93*t)*np.exp(-t/.035)) * np.minimum(1, t/.004)
def bass(m, d): t = tt(d); f = hz(m); return (np.sin(2*np.pi*f*t) + .3*np.sin(4*np.pi*f*t)) * np.minimum(1, t/.02) * np.exp(-t/(d*.9)) * np.minimum(1, (d-t)/.05)
def pad(ms, d): t = tt(d); x = sum(np.sin(2*np.pi*hz(m)*t) + .5*np.sin(2*np.pi*hz(m)*1.004*t) for m in ms); return x/len(ms) * np.minimum(1, t/.5) * np.minimum(1, (d-t)/.6)
def kick(): t = tt(.35); return np.sin(2*np.pi*np.cumsum(48 + 90*np.exp(-t/.03))/SR) * np.exp(-t/.11)
def hat(d=.05): t = tt(d); x = R.standard_normal(len(t)); x = np.diff(np.diff(x, prepend=0), prepend=0); return x/np.abs(x).max() * np.exp(-t/.012)
PROG = [(50, [62, 66, 69, 73]), (47, [62, 66, 71, 74]), (43, [62, 67, 71, 74]), (45, [64, 69, 73, 76])]   # D  Bm  G  A
PAT = [0, 2, 1, 3, 2, 1, 3, 2]
beat = 0
while beat * B < DUR:
    t = beat * B; bar = beat // 4; root, ch = PROG[bar % 4]; b = beat % 4
    quiet = 20.3 <= t < 21.9; dark = 21.9 <= t < 26.1; soft = 26.1 <= t < 33.6; lift = 33.6 <= t < 37.0; end = t >= 37.0
    if b == 0 and not end: add(pad([c - 12 for c in ch[:3]], min(4*B + .3, DUR - t)), t, .10 if not dark else .16)
    if quiet: beat += 1; continue
    if dark:
        if b == 0: add(bass(root - 12, 2*B), t, .34)
        add(marimba(ch[PAT[b*2]] - 12), t, .14, -.2)
    elif not end:
        for s in range(2):
            add(marimba(ch[PAT[(b*2+s) % 8]] + (12 if lift and s else 0)), t + s*B/2, .17 if t > 2.2 else .12, -.35 if s else .35)
        if t >= 2.2:
            if b in (0, 2) or lift: add(kick(), t, .42 if not soft else .24)
            add(hat(), t + B/2, .07, .25)
            if t >= 11.4: add(hat(), t + B*.75, .03, -.25)
            if b in (0, 2): add(bass(root - 12, B*1.6), t, .26)
    beat += 1
# end card: one held D chord with a rising arpeggio
add(pad([50, 57, 62, 66, 69], DUR - 36.95), 36.95, .2)
for i, m in enumerate([62, 66, 69, 74, 78, 81]): add(marimba(m, 1.4), 37.05 + i*.13, .2, -.4 + .16*i)
add(marimba(86, 1.2), 40.5, .14)
fo = int(.5*SR); out[-fo:] *= np.linspace(1, 0, fo)[:, None]
out *= .7 / np.abs(out).max()
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype('<i2').tobytes())
print('score', DUR)
