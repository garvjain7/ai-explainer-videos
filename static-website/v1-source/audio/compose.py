"""Score for the Static Website reel: 96 BPM (bar = 2.5 s from film 0), F major. Warm, crafted, design-studio:
felt-soft upright piano + vibraphone + harp + marimba pulse + cello, a synth pad and a soft kick/shaker groove.
Arc (film s): curious hook → near-silent question (Dm, cello drone) → the studio (pulse enters) → five craft beats (full groove)
→ products & explore (lighter, harp) → devices (lift) → address (breakdown) → riser → montage drive → the press (hit) → resolve on the end card.
Samples: VSCO2 CE / VCSL (CC0); synth layers are generated here. Run: LIB=<library> python -I audio/compose.py (DUR in env)"""
import sys, os, json
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..')); LIB = os.environ['LIB']
sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR, add, t_, env_exp, lp, bp, hp

S.seed(41)
OFF = .33; DUR = float(os.environ['DUR']); BAR, BEAT = 2.5, .625
f = lambda v: v + OFF
SEC = dict(question=f(4.94), studio=f(9.92), craft=f(16.66), explore=f(23.28), devices=f(30.54), address=f(34.86), montage=f(37.74), press=f(39.16), end=f(41.46))
NB = int(DUR // BAR) + 1
def sect(t):
    for k, a in sorted(SEC.items(), key=lambda kv: -kv[1]):
        if t >= a: return k
    return 'hook'
PROG = {'hook': ['F', 'Dm', 'Bb', 'C'], 'question': ['Dm', 'Bb', 'Gm', 'A'], 'studio': ['F', 'C', 'Dm', 'Bb'], 'craft': ['F', 'C', 'Dm', 'Bb'],
        'explore': ['Bb', 'F', 'C', 'Dm'], 'devices': ['Dm', 'Bb', 'F', 'C'], 'address': ['Bb', 'Bb', 'C', 'C'], 'montage': ['Dm', 'Bb', 'C', 'C'], 'press': ['Bb', 'C', 'F', 'F'], 'end': ['F', 'F', 'F', 'F']}
PAD = {'F': ['F3', 'A3', 'C4'], 'Dm': ['F3', 'A3', 'D4'], 'Bb': ['F3', 'Bb3', 'D4'], 'C': ['E3', 'G3', 'C4'], 'Gm': ['G3', 'Bb3', 'D4'], 'A': ['E3', 'A3', 'C#4']}
ROOTN = {'F': 'F2', 'Dm': 'D2', 'Bb': 'Bb1', 'C': 'C2', 'Gm': 'G1', 'A': 'A1'}
CH = [PROG[sect(b * BAR + .01)][b % 4] for b in range(NB)]
N = int(DUR * SR); syn = np.zeros((N, 2)); ev = []
def E(t, inst, p, d, v, pan=0., **kw):
    if 0 <= t < DUR - .05: ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **kw))
hzm = lambda m: 440 * 2 ** ((m - 69) / 12)
def saw(fr, d, n=12, det=0.):
    tt = t_(d); o = np.zeros_like(tt)
    for k in range(1, n + 1): o += np.sin(2 * np.pi * fr * k * (1 + det) * tt) / k
    return o
def padv(notes, d, v, cut=1600):
    o = sum(saw(hzm(S.midi(p)), d, 8, dt) for p in notes for dt in (-.003, .003)); o = lp(o, cut)
    a = np.minimum(1, t_(d) / .5) * np.minimum(1, (d - t_(d)) / .5); return (o / (np.abs(o).max() + 1e-9) * a * v).astype(np.float32)
def pluck(m, d, v, cut=700):
    tt = t_(d); o = saw(hzm(m), d, 6) * .5 + np.sin(2 * np.pi * hzm(m) * tt); o = lp(o, cut) * env_exp(d, .2); return (o / (np.abs(o).max() + 1e-9) * v).astype(np.float32)
def kick(v):
    d = .32; tt = t_(d); fr = 48 + 80 * np.exp(-tt / .03); return (np.sin(2 * np.pi * np.cumsum(fr) / SR) * env_exp(d, .12) * v).astype(np.float32)
def sub(v, d=1.6):
    tt = t_(d); fr = 62 * np.exp(-tt / .6) + 34; return (np.sin(2 * np.pi * np.cumsum(fr) / SR) * env_exp(d, .5) * v).astype(np.float32)
def riser(d, v):
    tt = t_(d); x = np.random.default_rng(9).standard_normal(len(tt)); o = np.zeros_like(x)
    for i in range(0, len(x), 480): fr = 260 * 12 ** (i / len(x)); seg = bp(x[max(0, i - 2000):i + 480], fr * .8, fr * 1.3); o[i:i + 480] = seg[-len(o[i:i + 480]):]
    return (o / (np.abs(o).max() + 1e-9) * (tt / d) ** 2.4 * v).astype(np.float32)
kicks = []
for b, ch in enumerate(CH):
    t0 = b * BAR; s = sect(t0 + .01)
    if t0 >= DUR: break
    tones = sorted(S.midi(p) for p in PAD[ch]); r = S.midi(ROOTN[ch])
    pv = {'hook': .14, 'question': .12, 'studio': .13, 'craft': .12, 'explore': .12, 'devices': .15, 'address': .17, 'montage': .16, 'press': .18, 'end': .18}[s]
    add(syn, padv(PAD[ch], BAR + .5, pv, 1100 if s == 'question' else 1700), t0, 1, 0)
    if s == 'hook':   # a curious piano motif, sparse
        for bt, k, v in [(0, 2, .3), (1.5, 0, .22), (2, 1, .26), (3, 2, .2)]: E(t0 + bt * BEAT, 'upright', S.name(tones[k] + 12), 1.4, v, .1)
        E(t0, 'vibraphone', S.name(tones[2] + 24), 1.6, .14, -.2)
        continue
    if s == 'question':   # near-silence: a cello drone and a single low piano note
        E(t0, 'cellos', S.name(r + 12), BAR + .3, .2, -.1); E(t0, 'upright', S.name(r + 24), 2.0, .16, .1)
        continue
    if s == 'address':
        E(t0, 'upright', S.name(tones[0] + 12), 2.2, .22); E(t0 + 2 * BEAT, 'upright', S.name(tones[2] + 12), 1.6, .18)
        E(t0, 'cellos', S.name(r + 12), BAR, .16)
        continue
    if s in ('press', 'end'):
        for p in PAD[ch]: E(t0, 'upright', S.name(S.midi(p) + 12), 2.3, .24)
        E(t0, 'cellos', S.name(r + 12), BAR + .2, .2); E(t0, 'harp', S.name(tones[2] + 24), 1.6, .2, .2)
        continue
    # grooves
    full = s in ('craft', 'devices', 'montage')
    for k in range(8):   # soft pluck bass in eighths
        m = r + (12 if k in (3, 6) else 0); add(syn, pluck(m, .3, .34 if k % 4 == 0 else .24), t0 + k * BEAT / 2, 1, 0)
    for k in range(4):
        if full or k % 2 == 0: kicks.append((t0 + k * BEAT, .42 if full else .3))
    for k in range(8): E(t0 + k * BEAT / 2, 'shaker', None, None, .1 if k % 2 else .14, .25)
    if full:
        for k in (1, 3): E(t0 + k * BEAT, 'claps', 'solo', None, .14, -.15)
        for k in range(8): E(t0 + k * BEAT / 2 + BEAT / 4, 'hihat', 'closed', None, .07, .3)
    arp = [tones[0], tones[1], tones[2], tones[1] + 12, tones[2] + 12, tones[1] + 12, tones[2], tones[1]]
    lead = {'studio': 'marimba', 'craft': 'marimba', 'explore': 'harp', 'devices': 'vibraphone', 'montage': 'marimba'}[s]
    for k, n in enumerate(arp):
        if lead == 'vibraphone' and k % 2: continue
        E(t0 + k * BEAT / 2, lead, S.name(n + 12), .5 if lead == 'marimba' else 1.0, .2 + (.05 if k % 4 == 0 else 0), .15 - .04 * k)
    if s in ('studio', 'explore'): E(t0, 'upright', S.name(tones[2] + 12), 1.8, .18, -.1)
    if s == 'montage': E(t0, 'glockenspiel', S.name(tones[2] + 24), 1.0, .12, .2)
# accents
E(f(9.92), 'sus_cymbal', 'hit', None, .1)
E(f(12.12), 'glockenspiel', 'C6', 1.0, .12, .2)
add(syn, riser(f(16.66) - f(15.3), .12), f(15.3), 1, 0)
for t, v in [(f(16.66), .4)]: E(t, 'crash', None, None, .12); add(syn, sub(v), t, 1, 0)
add(syn, riser(f(37.74) - f(36.6), .16), f(36.6), 1, 0)
E(f(37.74), 'crash', None, None, .14)
add(syn, sub(.55, 2.2), f(39.16), 1, 0); E(f(39.16), 'timpani', 'F2', 1.8, .4)
E(f(41.6), 'glockenspiel', 'A6', 1.4, .16, .1); E(f(41.75), 'glockenspiel', 'C7', 1.4, .12, -.1)
for t, v in kicks: add(syn, kick(v), t, 1, 0)
pump = np.ones(N)
for t, v in kicks:
    a = int(t * SR); n = int(.3 * SR); sg = 1 - .4 * np.exp(-np.linspace(0, 1, n) * 5); e = min(N, a + n); pump[a:e] = np.minimum(pump[a:e], sg[:e - a])
kick_layer = np.zeros((N, 2))
for t, v in kicks: add(kick_layer, kick(v), t, 1, 0)
syn = (syn - kick_layer) * pump[:, None] + kick_layer
mus = S.render(ev, dur=DUR)[:N]
mus = mus * .95 + syn[:len(mus)] * .5
mus = S.room(mus, size=.35, mix=.12)
fade = int(2.4 * SR); mus[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 2
mus *= .5 / max(1e-9, np.abs(mus).max())
sf.write(os.path.join(ROOT, 'audio/out/score.wav'), mus, SR, subtype='PCM_24')
har = [{'bar': b, 't0': b * BAR, 'chord': ch, 'notes': [S.midi(p) for p in PAD[ch]]} for b, ch in enumerate(CH)]
json.dump(har, open(os.path.join(ROOT, 'audio/out/harmony.json'), 'w'))
open(os.path.join(ROOT, 'audio/out/music_credits.txt'), 'w', encoding='utf-8').write('\n'.join(S.credits(sorted({e['inst'] for e in ev}))) + '\nSynth pad, pluck bass, kick, risers and sub: generated in audio/compose.py\n')
print('score', round(len(mus) / SR, 2), 's')
