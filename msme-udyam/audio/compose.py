"""Score for MSME Udyam "The Gateway": warm, confident pulse at 100 BPM in D major (bar = 2.4 s from film 0).
Synth kick + pluck bass + marimba ostinato + glockenspiel; a riser into the gateway; a minor turn at the fork ("which scheme?");
resolve on Elbow Grease; a near-silent drop and one hit on "advantage"; a light groove under the comment CTA.
Samples: VSCO2 CE / VCSL (CC0) via the Lemo-Opuscar sampler; synth layers generated here. Run: LIB=<library> DUR=<s> python -I audio/compose.py"""
import sys, os, json
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..')); LIB = os.environ['LIB']
sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR, add, t_, env_exp, lp

S.seed(11)
OFF = .33; DUR = float(os.environ['DUR']); BEAT = .6; BAR = 4 * BEAT
WD = json.load(open(os.path.join(ROOT, 'vo/words_final.json'), encoding='utf-8'))
def at(tok, n=1):
    k = 0
    for w in WD:
        if ''.join(c for c in w[0] if c.isalnum()) == tok:
            k += 1
            if k == n: return w[1] + OFF
    raise KeyError(tok)
T = dict(msme2=at('MSME', 2), gateway=at('gateway'), bizloans=at('Business'), revised=at('Revised'), lekin2=at('lekin', 2), elbow=at('Elbow'),
         give=at('Give'), advantage=at('advantage'), deserves=at('deserves'), apne=at('Apne'), msme3=at('MSME', 4), elbow2=at('Elbow', 2))
SEC = [('hook', 0), ('cert', T['msme2'] - .2), ('benefits', T['gateway'] + .3), ('limits', T['revised'] - .3), ('fork', T['lekin2']), ('eg', T['elbow'] - .3),
       ('drop', T['give'] - .4), ('cta', T['apne'] - .3), ('end', T['elbow2'] - .2)]
def sect(t):
    s = 'hook'
    for k, a in SEC:
        if t >= a: s = k
    return s
PROG = {'hook': ['D', 'Bm', 'G', 'A'], 'cert': ['D', 'G', 'Bm', 'A'], 'benefits': ['D', 'A', 'Bm', 'G'], 'limits': ['G', 'A', 'D', 'Bm'], 'fork': ['Bm', 'Em', 'Bm', 'F#m'],
        'eg': ['G', 'A', 'D', 'D'], 'drop': ['Bm', 'G', 'Bm', 'G'], 'cta': ['D', 'G', 'D', 'A'], 'end': ['D', 'D', 'D', 'D']}
PAD = {'D': ['F#3', 'A3', 'D4'], 'Bm': ['F#3', 'B3', 'D4'], 'G': ['G3', 'B3', 'D4'], 'A': ['E3', 'A3', 'C#4'], 'Em': ['E3', 'G3', 'B3'], 'F#m': ['F#3', 'A3', 'C#4']}
ROOTN = {'D': 'D2', 'Bm': 'B1', 'G': 'G1', 'A': 'A1', 'Em': 'E2', 'F#m': 'F#2'}
N = int(DUR * SR); syn = np.zeros((N, 2)); ev = []
DROP = (T['give'] - .4, T['advantage'] - .05)
def quiet(t): return DROP[0] <= t < DROP[1]
def E(t, inst, p, d, v, pan=0., **kw):
    if 0 <= t < DUR - .05 and not quiet(t): ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **kw))
hzm = lambda m: 440 * 2 ** ((m - 69) / 12)
def kick(v):
    d = .32; tt = t_(d); fr = 48 + 95 * np.exp(-tt / .028); return (np.sin(2 * np.pi * np.cumsum(fr) / SR) * env_exp(d, .11) * v).astype(np.float32)
def pluck(m, d, v):
    tt = t_(d); o = sum(a * np.sin(2 * np.pi * hzm(m) * k * tt) for k, a in [(1, 1), (2, .45), (3, .2)]); return (lp(o, 900) * env_exp(d, .16) * v).astype(np.float32)
def pad(notes, d, v):
    tt = t_(d); o = sum(np.sin(2 * np.pi * hzm(S.midi(p)) * tt * (1 + dt)) for p in notes for dt in (-.0025, .0025))
    a = np.minimum(1, tt / .5) * np.minimum(1, (d - tt) / .5); return (o / (np.abs(o).max() + 1e-9) * a * v).astype(np.float32)
def riser(d, v):
    tt = t_(d); fr = 220 * 4 ** (tt / d); o = np.sin(2 * np.pi * np.cumsum(fr) / SR) * .5 + np.random.default_rng(2).standard_normal(len(tt)) * .25
    return (lp(o, 5000) * (tt / d) ** 2 * v).astype(np.float32)
nb = int(DUR // BAR) + 1
for b in range(nb):
    t0 = b * BAR
    for k in range(4):                          # chords change every beat-bar quarter? no: one chord per bar, section-aware per bar start
        pass
    s = sect(t0 + .01); ch = PROG[s][b % 4]; tones = sorted(S.midi(p) for p in PAD[ch]); r = S.midi(ROOTN[ch])
    add(syn, pad(PAD[ch], BAR + .5, {'hook': .07, 'fork': .09, 'drop': .05, 'end': .12}.get(s, .055)), t0, 1, 0)
    if s == 'end':
        for k, m in enumerate([62, 66, 69, 74]): E(t0 + k * .15, 'marimba', S.name(m + 12), .9, .2, -.2 + .13 * k)
        E(t0, 'glockenspiel', S.name(86), 1.5, .13, .2); continue
    for k in range(4):
        t = t0 + k * BEAT
        if quiet(t): continue
        if s in ('benefits', 'limits', 'eg', 'cta') or (s == 'cert' and k % 2 == 0): add(syn, kick(.36 if k % 2 == 0 else .26), t, 1, 0)
        if s not in ('hook', 'drop'): add(syn, pluck(r + (12 if k == 2 else 0) + (7 if k == 3 else 0), .5, .28), t, 1, 0)
        if s in ('benefits', 'limits', 'eg', 'cta'):
            E(t + BEAT / 2, 'hihat', 'closed', None, .05, .3)
            if k in (1, 3): E(t, 'claps', 'group', None, .05, -.1)
    if s in ('hook', 'cert', 'benefits', 'limits', 'eg', 'cta', 'fork'):
        arp = [tones[0], tones[1], tones[2], tones[1] + 12, tones[2], tones[1], tones[0] + 12, tones[2]]
        n = 16 if s in ('benefits', 'eg') else 8
        for k, m in enumerate((arp * 2)[:n]):
            E(t0 + k * BAR / n, 'marimba', S.name(m + 12), .45, (.13 if s != 'hook' else .1) + (.05 if k % 4 == 0 else 0), .15 - .04 * (k % 8))
    if s in ('hook', 'cert', 'eg') and b % 2 == 0: E(t0, 'glockenspiel', S.name(tones[2] + 24), 1.3, .09, -.2)
# riser into the gateway, a lift into the limits, and the advantage hit
add(syn, riser(T['gateway'] - (T['msme2'] + 4.5), .1), T['msme2'] + 4.5, 1, 0)
for t in (T['gateway'], T['advantage']):
    add(syn, kick(.6), t, 1, 0); E(t, 'glockenspiel', 'D7', 1.6, .15, .1); E(t, 'marimba', 'D4', 1.0, .22, -.1)
mus = S.render(ev, dur=DUR)[:N]; mus = mus * .95 + syn[:len(mus)] * .55
g = np.ones(N); i0, i1 = int(DROP[0] * SR), int(DROP[1] * SR); g[i0:i1] = .08; g = np.convolve(g, np.ones(900) / 900, 'same'); mus *= g[:len(mus), None]
fade = int(2.2 * SR); mus[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 2
mus *= .5 / max(1e-9, np.abs(mus).max())
sf.write(os.path.join(ROOT, 'audio/out/score.wav'), mus, SR, subtype='PCM_24')
har = [{'bar': b, 't0': b * BAR, 'chord': PROG[sect(b * BAR + .01)][b % 4], 'notes': [S.midi(p) for p in PAD[PROG[sect(b * BAR + .01)][b % 4]]]} for b in range(nb)]
json.dump(har, open(os.path.join(ROOT, 'audio/out/harmony.json'), 'w'))
open(os.path.join(ROOT, 'audio/out/music_credits.txt'), 'w', encoding='utf-8').write('\n'.join(S.credits(sorted({e['inst'] for e in ev}))) + '\nSynth pad, pluck bass, kick, riser: generated in audio/compose.py\n')
print('score', round(len(mus) / SR, 2), 's')
