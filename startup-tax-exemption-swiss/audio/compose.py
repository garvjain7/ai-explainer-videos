"""Score for Startup Tax Exemption (Swiss Motion): a grid of its own — 120 BPM (bar = 2 s from film 0), C major.
A synth kick/pulse bass + closed hi-hat + woodblock clock, marimba ostinato, glockenspiel accents; one instrument added per idea.
Hard stop (near silence) before "100%"; drums drop while the yellow block slides (the exception sings as a sine glide); resolve on the end card.
Samples: VSCO2 CE / VCSL (CC0) via the Lemo-Opuscar sampler; synth layers generated here. Run: LIB=<library> python -I audio/compose.py (DUR in env)"""
import sys, os, json
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..')); LIB = os.environ['LIB']
sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR, add, t_, env_exp, lp, bp

S.seed(7)
OFF = .33; DUR = float(os.environ['DUR']); BAR, BEAT = 2.0, .5
K = json.load(open(os.path.join(ROOT, 'vo/timeline.json'), encoding='utf-8'))['keys']
f = lambda v: v + OFF
STOP = (f(K['hundred'] - .45), f(K['hundred'] + .06)); GLIDE = (f(K['teen']), f(K['consecutive'] + .45))
SEC = dict(provision=f(5.8), deduction=f(12.2), window=f(16.0), limit=f(20.45), process=f(25.3), final=f(35.0), end=f(37.85))
def sect(t):
    for k, a in sorted(SEC.items(), key=lambda kv: -kv[1]):
        if t >= a: return k
    return 'hook'
PROG = ['C', 'Am', 'F', 'G']
PAD = {'C': ['E3', 'G3', 'C4'], 'Am': ['E3', 'A3', 'C4'], 'F': ['F3', 'A3', 'C4'], 'G': ['D3', 'G3', 'B3']}
ROOTN = {'C': 'C2', 'Am': 'A1', 'F': 'F1', 'G': 'G1'}
NB = int(DUR // BAR) + 1; CH = [PROG[b % 4] if sect(b * BAR + .01) != 'end' else 'C' for b in range(NB)]
N = int(DUR * SR); syn = np.zeros((N, 2)); ev = []
def quiet(t): return STOP[0] <= t < STOP[1]
def E(t, inst, p, d, v, pan=0., **kw):
    if 0 <= t < DUR - .05 and not quiet(t): ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **kw))
hzm = lambda m: 440 * 2 ** ((m - 69) / 12)
def kick(v):
    d = .3; tt = t_(d); fr = 50 + 90 * np.exp(-tt / .025); return (np.sin(2 * np.pi * np.cumsum(fr) / SR) * env_exp(d, .1) * v).astype(np.float32)
def bass(m, d, v):
    tt = t_(d); o = np.sin(2 * np.pi * hzm(m) * tt) + .4 * np.sin(4 * np.pi * hzm(m) * tt) + .2 * np.sin(6 * np.pi * hzm(m) * tt); return (lp(o, 800) * env_exp(d, .12) * v).astype(np.float32)
def pad(notes, d, v):
    tt = t_(d); o = sum(np.sin(2 * np.pi * hzm(S.midi(p)) * tt * (1 + dt)) for p in notes for dt in (-.002, .002))
    a = np.minimum(1, tt / .4) * np.minimum(1, (d - tt) / .4); return (o / (np.abs(o).max() + 1e-9) * a * v).astype(np.float32)
def sine_glide(d, f0, f1, v):
    tt = t_(d); fr = f0 * (f1 / f0) ** (tt / d); o = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.minimum(1, tt / .05) * np.minimum(1, (d - tt) / .08); return (o * v).astype(np.float32)
kicks = []
for b, ch in enumerate(CH):
    t0 = b * BAR; s = sect(t0 + .01)
    if t0 >= DUR: break
    tones = sorted(S.midi(p) for p in PAD[ch]); r = S.midi(ROOTN[ch])
    add(syn, pad(PAD[ch], BAR + .4, {'hook': .06, 'end': .12}.get(s, .05)), t0, 1, 0)
    if s == 'end':
        for k, m in enumerate([60, 64, 67, 72]): E(t0 + k * .125, 'marimba', S.name(m + 12), .8, .2, -.2 + .13 * k)
        E(t0, 'glockenspiel', S.name(84), 1.4, .14, .2); continue
    # pulse bass in quarters (from the provision on), kick on beats
    for k in range(4):
        t = t0 + k * BEAT
        if quiet(t) or GLIDE[0] <= t < GLIDE[1]: continue
        if s != 'hook': add(syn, bass(r + (12 if k == 2 else 0), .45, .3), t, 1, 0)
        if s in ('deduction', 'limit', 'process') or (s == 'provision' and k % 2 == 0) or (s == 'window' and k % 2 == 0): kicks.append((t, .36))
    # the clock: woodblock on every beat in the hook, hats later
    for k in range(4): E(t0 + k * BEAT, 'woodblock', 'a', None, .14 if k == 0 else .09, .2)
    if s in ('deduction', 'limit', 'process'):
        for k in range(8): E(t0 + k * BEAT / 2 + BEAT / 4, 'hihat', 'closed', None, .06, .3)
    # marimba ostinato in eighths (16ths for the limit and the process)
    if s != 'hook':
        arp = [tones[0], tones[2], tones[1] + 12, tones[2], tones[0] + 12, tones[2], tones[1] + 12, tones[2]]
        n = 16 if s in ('limit', 'process') else 8
        seq = (arp * 2)[:n]
        for k, m in enumerate(seq):
            t = t0 + k * BAR / n
            if not (GLIDE[0] <= t < GLIDE[1]): E(t, 'marimba', S.name(m + 12), .4, .15 + (.05 if k % 4 == 0 else 0), .15 - .03 * (k % 8))
    if s in ('hook', 'process') and b % 2 == 0: E(t0, 'glockenspiel', S.name(tones[2] + 24), 1.2, .1, -.2)
# the exception sings: a sine glide following the yellow block
add(syn, sine_glide(GLIDE[1] - GLIDE[0], 523, 784, .06), GLIDE[0], 1, .1)
# accents on the three giant numbers
for t in (f(K['sec140']), f(K['hundred'] + .7), f(K['crore'] + .125)):
    E(t, 'glockenspiel', 'C7', 1.2, .14, .1); add(syn, kick(.55), t, 1, 0)
for t, v in kicks: add(syn, kick(v), t, 1, 0)
mus = S.render(ev, dur=DUR)[:N]
mus = mus * .95 + syn[:len(mus)] * .55
g = np.ones(N); i0, i1 = int(STOP[0] * SR), int(STOP[1] * SR); g[i0:i1] = .03; g = np.convolve(g, np.ones(600) / 600, 'same'); mus *= g[:len(mus), None]
fade = int(1.8 * SR); mus[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 2
mus *= .5 / max(1e-9, np.abs(mus).max())
sf.write(os.path.join(ROOT, 'audio/out/score.wav'), mus, SR, subtype='PCM_24')
har = [{'bar': b, 't0': b * BAR, 'chord': ch, 'notes': [S.midi(p) for p in PAD[ch]]} for b, ch in enumerate(CH)]
json.dump(har, open(os.path.join(ROOT, 'audio/out/harmony.json'), 'w'))
open(os.path.join(ROOT, 'audio/out/music_credits.txt'), 'w', encoding='utf-8').write('\n'.join(S.credits(sorted({e['inst'] for e in ev}))) + '\nSynth pad, pulse bass, kick and sine glide: generated in audio/compose.py\n')
print('score', round(len(mus) / SR, 2), 's')
