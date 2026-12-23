"""Original score for the NIDHI reel. Two resolutions, like the picture: a hi-fi world (marimba, round bass, soft kit, pad)
and a square-wave chip voice for Nib. 112 bpm, D major, sections follow the film. Usage: python -I compose.py <out.wav>"""
import sys, wave
import numpy as np
SR = 48000; DUR = 51.5; N = int(DUR * SR); out = np.zeros((N, 2)); R = np.random.default_rng(21)
BPM = 112; B = 60 / BPM
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def add(x, t, g=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i < 0: return
    x = x[:N - i]; out[i:i + len(x), 0] += x * g * (1 - max(0, pan)); out[i:i + len(x), 1] += x * g * (1 + min(0, pan))
tt = lambda d: np.arange(int(d * SR)) / SR
def marimba(m, d=.5): t = tt(d); f = hz(m); return (np.sin(2*np.pi*f*t)*np.exp(-t/.17) + .28*np.sin(2*np.pi*f*3.93*t)*np.exp(-t/.035)) * np.minimum(1, t/.004)
def bell(m, d=.9): t = tt(d); f = hz(m); return (np.sin(2*np.pi*f*t) + .4*np.sin(2*np.pi*f*2.76*t)*np.exp(-t/.2) + .2*np.sin(2*np.pi*f*5.4*t)*np.exp(-t/.08))*np.exp(-t/.4)*np.minimum(1, t/.003)
def bass(m, d): t = tt(d); f = hz(m); return (np.sin(2*np.pi*f*t) + .3*np.sin(4*np.pi*f*t)) * np.minimum(1, t/.02) * np.exp(-t/(d*.9)) * np.minimum(1, (d-t)/.05)
def pad(ms, d): t = tt(d); x = sum(np.sin(2*np.pi*hz(m)*t) + .5*np.sin(2*np.pi*hz(m)*1.004*t) for m in ms); return x/len(ms) * np.minimum(1, t/.6) * np.minimum(1, (d-t)/.7)
def kick(): t = tt(.35); return np.sin(2*np.pi*np.cumsum(48 + 90*np.exp(-t/.03))/SR) * np.exp(-t/.11)
def hat(d=.05): t = tt(d); x = R.standard_normal(len(t)); x = np.diff(np.diff(x, prepend=0), prepend=0); return x/np.abs(x).max() * np.exp(-t/.012)
def snare(): t = tt(.18); x = R.standard_normal(len(t)); return (x/np.abs(x).max()*np.exp(-t/.05) + .5*np.sin(2*np.pi*190*t)*np.exp(-t/.04))
def pulse(m, d=.14, duty=.25): t = tt(d); ph = (hz(m) * t) % 1; return np.where(ph < duty, 1., -1.) * np.exp(-t/(d*.7)) * np.minimum(1, t/.002)
MAJ = [(50, [62, 66, 69, 73]), (47, [62, 66, 71, 74]), (43, [62, 67, 71, 74]), (45, [64, 69, 73, 76])]     # D Bm G A
MIN = [(47, [62, 66, 71, 74]), (43, [62, 67, 71, 74]), (47, [62, 66, 71, 74]), (42, [61, 66, 69, 73])]     # Bm G Bm F#m  (the gap)
PAT = [0, 2, 1, 3, 2, 1, 3, 2]
def sec(t):
    if t < 3.88: return 'work'
    if t < 7.74: return 'gap'
    if t < 13.04: return 'seed'
    if t < 18.9: return 'scheme'
    if t < 19.1: return 'silence'
    if t < 21.66: return 'crore'
    if t < 29.0: return 'drive'
    if t < 36.26: return 'proposal'
    if t < 46.6: return 'support'
    return 'end'
beat = 0
while beat * B < DUR:
    t = beat * B; bar = beat // 4; b = beat % 4; s = sec(t)
    prog = MIN if s == 'gap' else MAJ; root, ch = prog[bar % 4]
    if s == 'silence': beat += 1; continue
    if b == 0 and s != 'end': add(pad([c - 12 for c in ch[:3]], 4*B + .3), t, .13 if s in ('gap', 'crore') else .09)
    if s == 'work':
        for q in range(2): add(marimba(ch[PAT[(b*2+q) % 8]] + 12 * q, .4), t + q*B/2, .12, -.3 if q else .3)
        add(hat(), t + B/2, .05, .25)
        if b in (0, 2) and t > 1.6: add(kick(), t, .26)
    elif s == 'gap':
        if b == 0: add(bass(root - 12, 2*B), t, .3)
        add(marimba(ch[PAT[b*2] % 4] - 12, .6), t, .13, -.2)
        if b == 2: add(marimba(ch[3] , .8), t, .08, .3)
    elif s == 'seed':
        for q in range(2): add(marimba(ch[PAT[(b*2+q) % 8]] + (12 if bar % 2 else 0), .4), t + q*B/2, .15, -.35 if q else .35)
        if b in (0, 2): add(kick(), t, .28); add(bass(root - 12, B*1.6), t, .24)
        add(hat(), t + B/2, .06, .25)
        if t > 11 and b in (1, 3): add(snare(), t, .08)
    elif s in ('scheme', 'drive', 'support'):
        lift = s != 'scheme'
        for q in range(2): add(marimba(ch[PAT[(b*2+q) % 8]] + (12 if lift and q else 0), .42), t + q*B/2, .17 if lift else .14, -.35 if q else .35)
        if b in (0, 2): add(kick(), t, .36 if lift else .26)
        if b in (1, 3) and lift: add(snare(), t, .1)
        add(hat(), t + B/2, .07, .25); add(hat(), t + B*.75, .03, -.25)
        if b in (0, 2): add(bass(root - 12, B*1.6), t, .27)
    elif s == 'crore':
        if b == 0: add(bass(root - 12, 2*B), t, .34)
        add(marimba(ch[PAT[b*2]] - 12, .5), t, .14, -.2)
        if b in (0, 2): add(kick(), t, .3)
    elif s == 'proposal':
        for q in range(2): add(marimba(ch[PAT[(b*2+q) % 8]], .35), t + q*B/2, .10, -.3 if q else .3)
        if b in (0, 2): add(kick(), t, .18)
        add(hat(), t + B/2, .04, .25)
        if t > 33.6 and b in (1, 3): add(snare(), t, .07)
        if b == 0: add(bass(root - 12, B*1.8), t, .22)
    beat += 1
# the hit on the number and the lift into the end card
add(kick(), 19.1, .5); add(bass(38, 1.0), 19.1, .35)
for i, m in enumerate([62, 66, 69, 74, 78]): add(marimba(m, 1.2), 19.1 + i * .02, .12, -.3 + .15 * i)
add(pad([50, 57, 62, 66, 69], 2.4), 19.1, .2)
# Nib's chip voice: lands on the narrated beats
for t, m in [(10.3, 81), (10.55, 85), (10.8, 88), (11.9, 93), (25.05, 81), (25.2, 85), (25.35, 88), (25.5, 93), (28.2, 86), (35.4, 81), (35.55, 86), (35.7, 90), (35.85, 93), (42.9, 86), (43.05, 90), (43.2, 93)]:
    add(pulse(m), t, .11, .0)
for t in (18.4, 20.0): add(pulse(74, .1), t, .08)
# end card: held D chord, rising arpeggio
add(pad([50, 57, 62, 66, 69], DUR - 46.7), 46.7, .22)
for i, m in enumerate([62, 66, 69, 74, 78, 81]): add(marimba(m, 1.4), 46.85 + i*.13, .2, -.4 + .16*i)
add(bell(86, 1.4), 49.78, .1); add(bell(90, 1.4), 50.2, .08)
fo = int(.7*SR); out[-fo:] *= np.linspace(1, 0, fo)[:, None]
out *= .7 / np.abs(out).max()
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype('<i2').tobytes())
print('score', DUR)
