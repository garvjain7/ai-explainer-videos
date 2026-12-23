"""Score for NIDHI v3: motorik pulse at 120 bpm (beat .5 s), D major, marimba/vibes + soft bass + dry kit. Hard stop in the silence 18.93-19.1."""
import sys, wave
import numpy as np
from scipy.signal import butter, sosfilt
SR = 48000; DUR = 51.5; N = int(DUR * SR); out = np.zeros((N, 2)); R = np.random.default_rng(11); B = .5
hz = lambda m: 440 * 2 ** ((m - 69) / 12); tt = lambda d: np.arange(int(d * SR)) / SR
def add(x, t, g=1., pan=0.):
    i = int(t * SR)
    if i >= N or i < 0: return
    x = x[:N - i]; out[i:i + len(x), 0] += x * g * (1 - max(0, pan)); out[i:i + len(x), 1] += x * g * (1 + min(0, pan))
lp = lambda x, f: sosfilt(butter(2, f, 'low', fs=SR, output='sos'), x); hp = lambda x, f: sosfilt(butter(2, f, 'high', fs=SR, output='sos'), x)
def marimba(m, d=.5): t = tt(d); f = hz(m); return (np.sin(2*np.pi*f*t)*np.exp(-t/.2) + .3*np.sin(2*np.pi*f*3.93*t)*np.exp(-t/.04))*np.minimum(1, t/.004)
def vibes(m, d=1.2): t = tt(d); f = hz(m); return (np.sin(2*np.pi*f*t)*(1+.15*np.sin(2*np.pi*5*t)) + .2*np.sin(2*np.pi*f*4*t)*np.exp(-t/.1))*np.exp(-t/.7)*np.minimum(1, t/.004)
def bass(m, d): t = tt(d); f = hz(m); return (np.sin(2*np.pi*f*t) + .25*np.sin(4*np.pi*f*t))*np.minimum(1, t/.01)*np.exp(-t/(d*.8))*np.minimum(1, (d-t)/.03)
def pad(ms, d): t = tt(d); x = sum(np.sin(2*np.pi*hz(m)*t) + .4*np.sin(2*np.pi*hz(m)*1.003*t) for m in ms)/len(ms); return lp(x, 1800)*np.minimum(1, t/.8)*np.minimum(1, (d-t)/.8)
def kick(): t = tt(.3); return np.sin(2*np.pi*np.cumsum(50 + 90*np.exp(-t/.03))/SR)*np.exp(-t/.1)
def hat(): t = tt(.04); return hp(R.standard_normal(len(t)), 7000)*np.exp(-t/.01)
def rim(): t = tt(.06); return np.sin(2*np.pi*1700*t)*np.exp(-t/.012) + .3*hp(R.standard_normal(len(t)), 3000)*np.exp(-t/.01)
def boom(): t = tt(2.6); return np.sin(2*np.pi*np.cumsum(38 + 70*np.exp(-t/.07))/SR)*np.exp(-t/.8)
CH = {'D': (38, [62, 66, 69, 74]), 'Bm': (35, [62, 66, 71, 74]), 'G': (43, [62, 67, 71, 74]), 'A': (45, [61, 64, 69, 73]), 'Dm': (38, [62, 65, 69, 74])}
PROG = ['D', 'Bm', 'G', 'A']
def sec(t):
    for a, b, n in ((0, 3.88, 'work'), (3.88, 7.74, 'gap'), (7.74, 13.0, 'nidhi'), (13.0, 18.93, 'scheme'), (18.93, 19.1, 'stop'), (19.1, 21.62, 'crore'), (21.62, 28.98, 'drive'), (28.98, 32.3, 'doubt'), (32.3, 36.2, 'build'), (36.2, 46.5, 'work2'), (46.5, 99, 'end')):
        if a <= t < b: return n
PAT = [0, 2, 3, 2, 1, 3, 2, 0]
beat = 0
while beat * B < DUR:
    t = beat * B; s = sec(t); bar = int(beat // 4) % 4; b4 = int(beat % 4); beat += 1
    if s == 'stop': continue
    root, ch = CH['Dm' if s in ('gap', 'doubt') else PROG[bar]]
    if b4 == 0 and s != 'work': add(pad(ch[:3], 4*B + .3), t, .07 if s in ('gap', 'doubt') else .09)
    if s in ('nidhi', 'scheme', 'crore', 'drive', 'build', 'work2', 'end', 'work'):
        full = s not in ('work', 'scheme')
        for q in range(2):
            n = ch[PAT[(b4*2 + q) % 8] % 4] + (12 if s in ('crore', 'drive', 'build') and q else 0)
            add(marimba(n + (0 if s != 'scheme' else 0), .45), t + q*B/2, .14 if full else .1, -.3 if q else .3)
        if s != 'work' or t > 1.5: add(hat(), t + B/2, .05, .2)
        if s not in ('work',) and b4 in (0, 2): add(kick(), t, .3 if full else .2)
        if s not in ('work',) and b4 in (1, 3) and s in ('drive', 'build', 'work2', 'crore', 'end'): add(rim(), t, .08)
        if s != 'work': add(bass(root, B*.9), t, .28 if full else .2); add(bass(root + (7 if b4 % 2 else 0), B*.45), t + B/2, .18 if full else .12)
    elif s == 'gap':
        if b4 == 0: add(bass(root, 2*B), t, .26)
        if b4 in (0, 2): add(vibes(ch[3] - 12 + (2 if b4 else 0), 1.4), t, .1, -.2)
    elif s == 'doubt':
        if b4 == 0: add(bass(root, 2*B), t, .22)
        if b4 == 2: add(vibes(ch[1], 1.2), t + .02, .08, .2)
# accents
add(boom(), 6.68, .5); add(boom(), 7.9, .4); add(boom(), 13.0, .35); add(boom(), 19.1, .85); add(vibes(86, 3), 19.1, .12); add(vibes(74, 3), 19.1, .12); add(boom(), 36.26, .35); add(boom(), 46.5, .4); add(vibes(86, 2.5), 32.34, .1)
i0, i1 = int(18.93*SR), int(19.09*SR); env = np.ones(N); env[i0:i1] = 0; r = int(.03*SR); env[i0-r:i0] = np.linspace(1, 0, r); out *= env[:, None]
f = int(1.2*SR); out[N-f:] *= np.linspace(1, 0, f)[:, None]; out = np.tanh(out*1.5)*.6
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1)*32767).astype('<i2').tobytes())
print('score ok')
