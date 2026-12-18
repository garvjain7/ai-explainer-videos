"""v2 score: subtle, premium, 120 BPM (a bar = 2 s from film 0), G major, cued to the scenes of src2/film2.js (film time = voice + OFF).
Hook: vibraphone question + pizz → benefits groove (marimba ostinato, pizz bass, shaker, kick) → 2026: drums out, pad + pulse, riser into the ₹200 Cr hit →
eligibility groove → conditions: thin, minor, a near-silent breath on "nahi hai" → Elbow Grease: warm vibes + strings, soft kick returns → CTA: the theme, then a held chord.
Samples: VSCO2 CE / VCSL (CC0). Run: LIB=<library> <LIB>/.venv/Scripts/python -I audio2/compose2.py"""
import sys, os, json
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..')); LIB = os.environ['LIB']
sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR, add, t_, env_exp

S.seed(11)
OFF = .35; DUR = float(os.environ['DUR']); BAR, BEAT = 2.0, .5
f = lambda v: v + OFF   # voice → film time
SEC = dict(groove=f(9.80), dark=f(19.40), hit=f(23.70), light=f(25.68), cond=f(33.84), stop=f(37.60), eg=f(41.28), ask=f(48.32), cta=f(50.36), end=f(52.20))
NB = int(DUR // BAR) + 1
def sect(t):
    for name, a in sorted([(k, v) for k, v in SEC.items()], key=lambda kv: -kv[1]):
        if t >= a: return name
    return 'hook'
PROG = {'hook': ['G', 'Em', 'C', 'D'], 'groove': ['G', 'D', 'Em', 'C'], 'dark': ['Em', 'C', 'Em', 'D'], 'hit': ['G', 'D', 'C', 'D'], 'light': ['G', 'D', 'Em', 'C'],
        'cond': ['Em', 'C', 'Am', 'B7'], 'stop': ['Em', 'C', 'Am', 'D'], 'eg': ['C', 'G', 'Am', 'D'], 'ask': ['C', 'D', 'G', 'G'], 'cta': ['C', 'D', 'G', 'G'], 'end': ['G', 'G', 'G', 'G']}
PAD = {'G': ['G3', 'B3', 'D4'], 'D': ['F#3', 'A3', 'D4'], 'Em': ['G3', 'B3', 'E4'], 'C': ['G3', 'C4', 'E4'], 'Am': ['A3', 'C4', 'E4'], 'B7': ['F#3', 'A3', 'D#4']}
ROOTN = {'G': 'G2', 'D': 'D2', 'Em': 'E2', 'C': 'C2', 'Am': 'A2', 'B7': 'B1'}
CH = [PROG[sect(b * BAR + .01)][b % 4] for b in range(NB)]
ev = []
def E(t, inst, p, d, v, pan=0., **kw):
    if 0 <= t < DUR - .05: ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **kw))
for b, ch in enumerate(CH):
    t0 = b * BAR; s = sect(t0 + .01)
    if t0 >= DUR: break
    # pad: everywhere except the breath after "nahi hai"
    quiet = SEC['stop'] - .05 < t0 + BAR and t0 < SEC['stop'] + .9
    for i, p in enumerate(PAD[ch]):
        v = {'dark': .24, 'hit': .2, 'cond': .22, 'stop': .2, 'eg': .24, 'end': .22}.get(s, .15)
        st, en = t0, t0 + BAR + .1
        if quiet: en = min(en, SEC['stop'] - .02); st = max(st, SEC['stop'] + .85) if t0 + BAR > SEC['stop'] + .85 else st
        if en - st > .3 and not (st >= SEC['stop'] - .05 and st < SEC['stop'] + .85): E(st, 'violas' if i else 'cellos', p, en - st, v, [-.3, 0, .3][i], attack=.5, release=.6)
    if s == 'hook':
        for bt, n, d in [(0, 'D5', 1), (1, 'G5', .5), (1.5, 'A5', 1.5), (3, 'B5', 1)]: E(t0 + bt * BEAT, 'vibraphone', n, d * BEAT + .3, .36, .1)
        if t0 >= 2: E(t0, 'contrabass_pizz', ROOTN[ch], .45, .55); E(t0 + 3 * BEAT, 'contrabass_pizz', ROOTN[ch], .3, .4)
        continue
    if s in ('dark',):   # a low pulse on eighths, no drums
        for k in range(8): E(t0 + k * BEAT / 2, 'contrabass_pizz', ROOTN[ch], .2, .32 + (.12 if k % 4 == 0 else 0))
        E(t0, 'vibraphone', S.name(S.midi(PAD[ch][2]) + 12), 1.6, .22, -.2)
        continue
    if s in ('cond', 'stop'):
        if quiet: continue
        E(t0, 'contrabass_pizz', ROOTN[ch], .5, .5); E(t0 + 2 * BEAT, 'contrabass_pizz', ROOTN[ch], .4, .36)
        tones = sorted(S.midi(p) + 12 for p in PAD[ch]); E(t0 + BEAT, 'vibraphone', S.name(tones[2]), .9, .2, .2); E(t0 + 3 * BEAT, 'vibraphone', S.name(tones[1]), .9, .18, -.2)
        continue
    if s == 'eg':
        tones = sorted(S.midi(p) + 12 for p in PAD[ch])
        for k, n in enumerate([tones[0], tones[1], tones[2], tones[1], tones[0] + 12, tones[2], tones[1], tones[2]]): E(t0 + k * BEAT / 2, 'vibraphone', S.name(n), .6, .24 + (.06 if k == 0 else 0), -.1 + .03 * k)
        E(t0, 'contrabass_pizz', ROOTN[ch], .5, .6); E(t0 + 2 * BEAT, 'contrabass_pizz', ROOTN[ch], .4, .45)
        continue
    if s == 'end':
        continue
    # grooves: benefits, after the hit, eligibility, ask, cta
    tones = sorted(S.midi(p) + 12 for p in PAD[ch])
    if s in ('cta',) and t0 < SEC['end']:
        for bt, n, d in [(0, 'B5', 1), (1, 'D6', .5), (1.5, 'E6', .5), (2, 'G6', 1.5), (3.5, 'F#6', .5)]: E(t0 + bt * BEAT, 'marimba', n, max(.18, d * BEAT), .5, .05)
    else:
        for k, n in enumerate([tones[2], tones[1], tones[2], tones[0], tones[2], tones[1], tones[2], tones[1]]): E(t0 + k * BEAT / 2, 'marimba', S.name(n), .3, .24 + (.07 if k % 4 == 0 else 0), .12)
    E(t0, 'contrabass_pizz', ROOTN[ch], .45, .68); E(t0 + 2 * BEAT, 'contrabass_pizz', ROOTN[ch], .4, .52); E(t0 + 3.5 * BEAT, 'contrabass_pizz', ROOTN[ch], .2, .4)
    for k in range(8): E(t0 + k * BEAT / 2, 'shaker', 'down' if k % 2 == 0 else 'up', None, .12 + (.05 if k % 2 == 0 else 0), .35)
    if s in ('groove', 'cta') and t0 >= SEC['groove'] + 4:
        for k in (1, 3): E(t0 + k * BEAT, 'claps', 'solo', None, .2, -.2)
def chordhit(t, ch, v=.45):
    for p in PAD[ch]: E(t, 'violins_pizz', S.name(S.midi(p) + 12), .3, v, .2)
E(f(.50), 'timpani', 'G2', 1.0, .38)                                           # the stamp
E(f(7.40), 'glockenspiel', 'G6', .9, .26, .2)                                  # the seal
E(f(8.42), 'glockenspiel', 'D6', .9, .3, -.2)                                  # ≠
E(SEC['dark'], 'timpani', 'E2', 1.6, .42); E(SEC['dark'], 'sus_cymbal', 'hit', None, .16)
E(SEC['hit'], 'timpani', 'D2', 1.4, .55); E(SEC['hit'], 'sus_cymbal', 'hit', None, .22); chordhit(SEC['hit'], 'G', .45); E(SEC['hit'], 'glockenspiel', 'B6', 1.2, .36, .2)
E(f(32.62), 'glockenspiel', 'D7', 1.0, .26, .2)                                # "may be eligible"
E(f(41.70), 'glockenspiel', 'G6', 1.0, .28, -.2); E(f(41.70), 'timpani', 'G2', 1.4, .3)   # Elbow Grease arrives
E(f(49.32), 'glockenspiel', 'A6', .8, .26, .2)
E(SEC['cta'] + .14, 'timpani', 'G2', 1.6, .4); E(SEC['cta'] + .14, 'sus_cymbal', 'hit', None, .16)
END = SEC['end']
for p in ['G4', 'B4', 'D5', 'G5']: E(END, 'vibraphone', p, DUR - END - .3, .26, 0)
for p in ['G3', 'D4']: E(END, 'horn', p, DUR - END - .4, .2, 0, attack=.4, release=.6)
E(END, 'contrabass', 'G2', DUR - END - .4, .3, 0, attack=.3, release=.6)
mus = S.render(ev, dur=DUR)
def kick(v):
    d = .22; tt = t_(d); fr = 60 + 70 * np.exp(-tt / .03)
    return (np.sin(2 * np.pi * np.cumsum(fr) / SR) * env_exp(d, .07) * v).astype(np.float32)
def riser(d, v):
    tt = t_(d); x = np.random.default_rng(3).standard_normal(len(tt)); from core.audio.sfx import bp
    o = np.zeros_like(x)
    for i in range(0, len(x), 480): fr = 400 * (12) ** (i / len(x)); sg = bp(x[max(0, i - 2000):i + 480], fr * .8, fr * 1.25); o[i:i + 480] = sg[-len(o[i:i + 480]):]
    return (o / max(1e-9, np.abs(o).max()) * (tt / d) ** 2 * v).astype(np.float32)
for b in range(NB):
    t0 = b * BAR; s = sect(t0 + .01)
    if s in ('hook', 'dark', 'cond', 'stop', 'end') or t0 >= END: continue
    if s == 'eg' and t0 < f(43.3): continue
    for k in (0, 2): add(mus, kick((.3 if k == 0 else .22) * (.7 if s == 'eg' else 1)), t0 + k * BEAT, 1, 0)
add(mus, riser(f(23.70) - f(23.10), .22), f(23.10), 1, 0)
for t in (f(.50), SEC['hit'], SEC['cta'] + .14): add(mus, kick(.45), t, 1, 0)
mus = S.room(mus, size=.32, mix=.12)
# the breath on "nahi hai": music to near-zero for 0.8 s
a, b2 = int(SEC['stop'] * SR), int((SEC['stop'] + .8) * SR); fd = int(.08 * SR)
mus[a - fd:a] *= np.linspace(1, .03, fd)[:, None]; mus[a:b2] *= .03; mus[b2:b2 + fd] *= np.linspace(.03, 1, fd)[:, None]
fade = int(1.2 * SR); mus[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 2
mus *= .5 / max(1e-9, np.abs(mus).max())
os.makedirs(os.path.join(ROOT, 'audio2/out'), exist_ok=True)
sf.write(os.path.join(ROOT, 'audio2/out/score.wav'), mus[:int(DUR * SR)], SR, subtype='PCM_24')
har = [{'bar': b, 't0': b * BAR, 'chord': ch, 'notes': [S.midi(p) for p in PAD[ch]]} for b, ch in enumerate(CH)]
json.dump(har, open(os.path.join(ROOT, 'audio2/out/harmony.json'), 'w'))
open(os.path.join(ROOT, 'audio2/out/music_credits.txt'), 'w', encoding='utf-8').write('\n'.join(S.credits(sorted({e['inst'] for e in ev}))))
print('score', mus.shape, round(mus.shape[0] / SR, 2), 's')
