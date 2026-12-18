"""Score for the e-commerce commercial: 120 BPM (bar = 2 s from film 0), D major, modern and premium:
procedural synth pad + pluck bass + kick with sidechain pump, sampled hats/claps/shaker, and one lead colour per store
(piano · AUREL, bright synth arp · VOLTA, harp · solenne, marimba · dailydash). Intensity follows the narration:
quiet hook → groove through the stores → a cold, mechanical pulse on "ek jaisi" → tension and a riser into the shatter →
warm swell while the store is built → full groove (discovery) → breakdown (purpose) → tight minimal groove (back office) →
lift (look good / easier / simpler) → riser into the navy → anthem chords under the closing lines → a held chord.
Samples: VSCO2 CE / VCSL (CC0); synths are generated here. Run: LIB=<library> python -I audio/compose.py (DUR in env)"""
import sys, os, json
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..')); LIB = os.environ['LIB']
sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR, add, t_, env_exp, lp, bp, hp

S.seed(23)
OFF = .3; DUR = float(os.environ['DUR']); BAR, BEAT = 2.0, .5
f = lambda v: v + OFF
SEC = dict(tour=f(4.9), grid=f(14.1), cold=f(18.98), tension=f(20.6), build=f(23.24), disco=f(28.1), purpose=f(33.95), admin=f(36.2), good=f(43.3), conv=f(49.25), finale=f(52.22), end=f(57.9))
NB = int(DUR // BAR) + 1
def sect(t):
    for k, a in sorted(SEC.items(), key=lambda kv: -kv[1]):
        if t >= a: return k
    return 'hook'
POP = ['D', 'A', 'Bm', 'G']
PROG = {'hook': ['D', 'Bm', 'G', 'A'], 'tour': POP, 'grid': POP, 'cold': ['Bm'] * 4, 'tension': ['Bm', 'G', 'Em', 'F#'], 'build': ['G', 'A', 'D', 'D'],
        'disco': POP, 'purpose': ['G', 'A', 'Bm', 'A'], 'admin': ['Bm', 'G', 'D', 'A'], 'good': POP, 'conv': ['G', 'A', 'Bm', 'A'], 'finale': ['G', 'A', 'D', 'D'], 'end': ['D'] * 4}
PAD = {'D': ['F#3', 'A3', 'D4'], 'A': ['E3', 'A3', 'C#4'], 'Bm': ['F#3', 'B3', 'D4'], 'G': ['G3', 'B3', 'D4'], 'Em': ['G3', 'B3', 'E4'], 'F#': ['F#3', 'A#3', 'C#4']}
ROOTN = {'D': 'D2', 'A': 'A1', 'Bm': 'B1', 'G': 'G1', 'Em': 'E2', 'F#': 'F#2'}
# chord per half bar (sections can start mid-bar): use the section at each bar's start
CH = [PROG[sect(b * BAR + .01)][b % 4] for b in range(NB)]
N = int(DUR * SR); syn = np.zeros((N, 2)); ev = []
def E(t, inst, p, d, v, pan=0., **kw):
    if 0 <= t < DUR - .05: ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **kw))
hzm = lambda m: 440 * 2 ** ((m - 69) / 12)
def saw(fr, d, n=14, det=0.):
    tt = t_(d); o = np.zeros_like(tt)
    for k in range(1, n + 1): o += np.sin(2 * np.pi * fr * k * (1 + det) * tt) / k
    return o
def padv(notes, d, v, cut=1800):
    o = sum(saw(hzm(S.midi(p)), d, 10, dt) for p in notes for dt in (-.004, .004)); o = lp(o, cut)
    a = np.minimum(1, t_(d) / .35) * np.minimum(1, (d - t_(d)) / .4); return (o / (np.abs(o).max() + 1e-9) * a * v).astype(np.float32)
def pluck(m, d, v, cut=900):
    tt = t_(d); o = saw(hzm(m), d, 8) * .6 + np.sin(2 * np.pi * hzm(m) * tt); o = lp(o, cut) * env_exp(d, .16); return (o / (np.abs(o).max() + 1e-9) * v).astype(np.float32)
def kick(v):
    d = .3; tt = t_(d); fr = 52 + 90 * np.exp(-tt / .025); return (np.sin(2 * np.pi * np.cumsum(fr) / SR) * env_exp(d, .11) * v).astype(np.float32)
def sub(v, d=1.2):
    tt = t_(d); fr = 70 * np.exp(-tt / .5) + 30; return (np.sin(2 * np.pi * np.cumsum(fr) / SR) * env_exp(d, .45) * v).astype(np.float32)
def riser(d, v):
    tt = t_(d); x = np.random.default_rng(5).standard_normal(len(tt)); o = np.zeros_like(x)
    for i in range(0, len(x), 480): fr = 300 * 14 ** (i / len(x)); seg = bp(x[max(0, i - 2000):i + 480], fr * .8, fr * 1.3); o[i:i + 480] = seg[-len(o[i:i + 480]):]
    return (o / (np.abs(o).max() + 1e-9) * (tt / d) ** 2.2 * v).astype(np.float32)
def blipq(m, v):
    d = .14; tt = t_(d); o = np.sign(np.sin(2 * np.pi * hzm(m) * tt)) * env_exp(d, .05); return (lp(o, 2500) * v).astype(np.float32)
kicks = []
LEAD = lambda t: 'upright' if t < f(7.3) else 'synth' if t < f(9.24) else 'harp' if t < f(10.7) else 'marimba'
for b, ch in enumerate(CH):
    t0 = b * BAR; s = sect(t0 + .01)
    if t0 >= DUR: break
    tones = sorted(S.midi(p) for p in PAD[ch]); r = S.midi(ROOTN[ch])
    # pad (synth), everywhere but the cold template section
    if s not in ('cold',):
        v = {'hook': .16, 'tension': .2, 'build': .22, 'purpose': .2, 'finale': .2, 'end': .2}.get(s, .13); cut = {'hook': 1200, 'tension': 1500, 'build': 2400, 'finale': 2600}.get(s, 1800)
        add(syn, padv(PAD[ch], BAR + .35, v, cut), t0, 1, 0)
    if s == 'hook':
        for bt, n in [(0, 'A4'), (1.5, 'D5'), (2, 'F#5'), (3, 'E5')]: E(t0 + bt * BEAT, 'upright', n, .9, .3, .1)
        if t0 >= 2: add(syn, pluck(r, .5, .35), t0, 1, 0)
        continue
    if s == 'cold':   # one note, repeated, the same for everyone
        for k in range(8): add(syn, blipq(71 + (12 if k == 7 else 0), .09), t0 + k * BEAT / 2, 1, -.15 + .3 * (k % 2))
        add(syn, pluck(r, .35, .3, 500), t0, 1, 0)
        continue
    if s == 'tension':
        for k in range(8): add(syn, pluck(r, .2, .28 + .02 * k, 700), t0 + k * BEAT / 2, 1, 0)
        E(t0, 'violins_trem', S.name(tones[2] + 12), BAR, .22, .2)
        continue
    if s == 'build':
        for k, n in enumerate([tones[0], tones[1], tones[2], tones[0] + 12, tones[2], tones[1], tones[2], tones[0] + 12]): E(t0 + k * BEAT / 2, 'upright', S.name(n + 12), .6, .24 + .04 * (k == 0), -.1 + .03 * k)
        add(syn, pluck(r, .9, .4), t0, 1, 0); add(syn, pluck(r, .5, .3), t0 + 2 * BEAT, 1, 0)
        continue
    if s == 'purpose':
        for k, n in enumerate([tones[2], tones[1]]): E(t0 + k * 2 * BEAT, 'glockenspiel', S.name(n + 24), .9, .18, .2 * (1 - 2 * k))
        E(t0, 'upright', S.name(tones[0] + 12), 1.8, .24); E(t0, 'upright', S.name(tones[2] + 12), 1.8, .2)
        add(syn, pluck(r, 1.4, .36, 600), t0, 1, 0)
        continue
    if s == 'end':
        continue
    # grooves
    full = s in ('tour', 'grid', 'disco', 'good', 'conv', 'finale')
    for k in range(8):   # pluck bass in eighths: root, root, octave…
        m = r + (12 if k in (3, 6) else 0); add(syn, pluck(m, .24, .42 if k % 4 == 0 else .3, 800 if s != 'admin' else 600), t0 + k * BEAT / 2, 1, 0)
    for k in range(4):
        if full or (s == 'admin' and k % 2 == 0): kicks.append((t0 + k * BEAT, .5 if full else .38))
    hat_div = 4 if s == 'conv' else 2
    for k in range(4 * hat_div): E(t0 + k * BEAT / hat_div, 'hihat', 'closed', None, (.13 if k % 2 else .2) * (.85 if s == 'admin' else 1), .3)
    if s in ('grid', 'disco', 'good', 'finale', 'conv'):
        for k in (1, 3): E(t0 + k * BEAT, 'claps', 'solo', None, .24, -.15)
    if s == 'admin':
        for k in range(8): add(syn, blipq(tones[k % 3] + 24, .045), t0 + k * BEAT / 2 + .25, 1, -.3 + .085 * k)
    elif s == 'finale':
        for p in PAD[ch]: E(t0, 'upright', S.name(S.midi(p) + 12), 1.9, .3)
        E(t0, 'glockenspiel', S.name(tones[2] + 24), 1.2, .18, .2)
    else:   # lead colour
        arp = [tones[0], tones[2], tones[1] + 12, tones[2], tones[0] + 12, tones[2], tones[1] + 12, tones[2]]
        for k, n in enumerate(arp):
            tk = t0 + k * BEAT / 2; L = LEAD(tk) if s == 'tour' else 'marimba' if s in ('grid', 'conv') else 'upright' if s == 'disco' else 'marimba'
            if L == 'synth': add(syn, pluck(n + 12, .25, .16, 3800), tk, 1, -.2 + .05 * k)
            elif L == 'upright': (k % 2 == 0) and E(tk, 'upright', S.name(n + 12), .7, .22, .1)
            else: E(tk, L, S.name(n + 12), .45, .22 + (.05 if k % 4 == 0 else 0), .15)
# accents
E(f(4.9), 'sus_cymbal', 'hit', None, .12)
E(f(14.06), 'crash', None, None, .14)
add(syn, riser(f(23.24) - f(21.6), .2), f(21.6), 1, 0)
for t, v in [(f(23.24), .55), (f(52.22), .5)]: E(t, 'crash', None, None, .22); E(t, 'timpani', 'D2', 1.6, .45); add(syn, sub(v), t, 1, 0)
E(f(26.28), 'sus_cymbal', 'hit', None, .14); E(f(27.22), 'glockenspiel', 'A6', 1.0, .22, .2)
add(syn, riser(f(52.22) - f(50.9), .18), f(50.9), 1, 0)
E(f(20.62), 'glockenspiel', 'F#6', 1.0, .22, -.2)
END = SEC['end']
for p in ['D4', 'F#4', 'A4', 'D5']: E(END, 'upright', p, DUR - END - .2, .28)
add(syn, padv(['D3', 'A3', 'F#4'], DUR - END, .2, 2000), END, 1, 0); add(syn, pluck(S.midi('D2'), 2.5, .4, 500), END, 1, 0)
for t, v in kicks: add(syn, kick(v), t, 1, 0)
# sidechain pump on the synth layer (not the kick itself)
pump = np.ones(N)
for t, v in kicks:
    a = int(t * SR); n = int(.28 * SR); seg = 1 - .55 * np.exp(-np.linspace(0, 1, n) * 5); e = min(N, a + n); pump[a:e] = np.minimum(pump[a:e], seg[:e - a])
kick_layer = np.zeros((N, 2))
for t, v in kicks: add(kick_layer, kick(v), t, 1, 0)
syn = (syn - kick_layer) * pump[:, None] + kick_layer
mus = S.render(ev, dur=DUR)[:N]
mus = mus * .9 + syn[:len(mus)] * .55
mus = S.room(mus, size=.3, mix=.1)
fade = int(2.2 * SR); mus[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 2
mus *= .5 / max(1e-9, np.abs(mus).max())
sf.write(os.path.join(ROOT, 'audio/out/score.wav'), mus, SR, subtype='PCM_24')
har = [{'bar': b, 't0': b * BAR, 'chord': ch, 'notes': [S.midi(p) for p in PAD[ch]]} for b, ch in enumerate(CH)]
json.dump(har, open(os.path.join(ROOT, 'audio/out/harmony.json'), 'w'))
open(os.path.join(ROOT, 'audio/out/music_credits.txt'), 'w', encoding='utf-8').write('\n'.join(S.credits(sorted({e['inst'] for e in ev}))) + '\nSynth pad, pluck bass, kick, risers and sub drops: generated in audio/compose.py\n')
print('score', round(len(mus) / SR, 2), 's')
