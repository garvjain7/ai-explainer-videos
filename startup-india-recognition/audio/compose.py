"""Score for Registered ≠ Recognised: 120 BPM, G major, a bar = 2 s from 0.0, cued to vo/timeline.json.
Hook: vibraphone motif over a muted kick → groove (pizz bass, shaker, kick, marimba figure) → lift with claps for the benefits and the ₹200 Cr hit →
a real stop, then one held pad for the conditions → warm vibraphone without drums for Elbow Grease → the full mallet theme for the call to action.
Run: LIB=<library> <LIB>/.venv/Scripts/python -I audio/compose.py"""
import sys, os, json
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..')); LIB = os.environ['LIB']
sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR, add, t_, env_exp

S.seed(7)
TL = json.load(open(os.path.join(ROOT, 'vo/timeline.json'), encoding='utf-8')); DUR = TL['dur']; L = TL['lines']
BAR, BEAT = 2.0, .5
bar = lambda t: int(t // BAR)
# section boundaries (film seconds) from the voice
B_GROOVE = bar(L[2]['t0']); B_LIFT = bar(L[3]['t0']); STOP = L[7]['t1'] + .15; B_STOP = bar(STOP); B_EG = bar(L[10]['t0'] - .3); B_CTA = bar(L[11]['t0'] - .2)
HIT = L[5]['t0'] + (L[5]['t1'] - L[5]['t0']) * L[5]['text'].index('200 crore') / len(L[5]['text']) + .15
END = L[12]['t1'] + .85            # the end card lands
NB = int(DUR // BAR) + 1
PROG = ['G', 'D', 'Em', 'C']
CH = [PROG[b % 4] for b in range(NB)]
for b in range(B_STOP, B_EG): CH[b] = ['Em', 'C'][(b - B_STOP) % 2]
for b in range(B_EG, B_CTA): CH[b] = ['C', 'G', 'Am', 'D'][(b - B_EG) % 4]
for b in range(B_CTA, NB): CH[b] = ['G', 'D', 'C', 'D', 'G', 'G', 'G', 'G'][min(7, b - B_CTA)]
PAD = {'G': ['G3', 'B3', 'D4'], 'D': ['F#3', 'A3', 'D4'], 'Em': ['G3', 'B3', 'E4'], 'C': ['G3', 'C4', 'E4'], 'Am': ['A3', 'C4', 'E4']}
ROOT_ = {'G': 'G2', 'D': 'D2', 'Em': 'E2', 'C': 'C2', 'Am': 'A2'}
HEAD = [(0, 'B5', 1), (1, 'D6', .5), (1.5, 'E6', .5), (2, 'G6', 1.5), (3.5, 'F#6', .5)]
ev = []
def E(t, inst, p, d, v, pan=0., **kw):
    if t < DUR - .05: ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **kw))
for b, ch in enumerate(CH):
    t0 = b * BAR
    if t0 >= DUR: break
    stop = t0 + BAR > STOP and t0 < STOP + .9
    in_stop = B_STOP <= b < B_EG
    # pad: everywhere except the silence; alone in the conditions
    if not (STOP - .1 < t0 < STOP + .9):
        for i, p in enumerate(PAD[ch]):
            st = max(t0, STOP + .85) if b == B_STOP else t0
            if b == B_STOP - 1: E(t0, 'violas' if i else 'cellos', p, max(.2, STOP - t0), .2, [-.3, 0, .3][i], attack=.35, release=.25)
            elif BAR + .1 - (st - t0) > .3: E(st, 'violas' if i else 'cellos', p, BAR + .1 - (st - t0), .26 if in_stop else .2, [-.3, 0, .3][i], attack=.5 if in_stop else .35, release=.6)
    if in_stop: continue
    if b < B_GROOVE:            # the hook: a vibraphone question
        for (bt, n, d) in [(0, 'D5', 1), (1, 'G5', .5), (1.5, 'A5', 1.5), (3, 'B5', 1)]: E(t0 + bt * BEAT, 'vibraphone', n, d * BEAT + .3, .45, .1)
        continue
    if b >= B_EG and b < B_CTA:  # Elbow Grease: warm, no drums
        tones = sorted(S.midi(p) + 12 for p in PAD[ch])
        for k, n in enumerate([tones[0], tones[1], tones[2], tones[1]]): E(t0 + k * BEAT, 'vibraphone', S.name(n), .9, .34, -.1)
        E(t0, 'contrabass_pizz', ROOT_[ch], .5, .6)
        continue
    if b >= B_CTA and b < B_CTA + 3 or b in (B_LIFT, ):
        for (bt, n, d) in HEAD: E(t0 + bt * BEAT, 'marimba', n, max(.18, d * BEAT), .7, .05)
    else:
        tones = sorted(S.midi(p) + 12 for p in PAD[ch])
        for k, n in enumerate([tones[2], tones[1], tones[2], tones[0]]): E(t0 + k * BEAT + (.25 if k % 2 else 0), 'marimba', S.name(n), .35, .36 + (.06 if k == 0 else 0), .1)
    if t0 < END:
        E(t0, 'contrabass_pizz', ROOT_[ch], .45, .74); E(t0 + 2 * BEAT, 'contrabass_pizz', ROOT_[ch], .4, .58); E(t0 + 3.5 * BEAT, 'contrabass_pizz', ROOT_[ch], .2, .45)
        for k in range(8): E(t0 + k * BEAT / 2, 'shaker', 'down' if k % 2 == 0 else 'up', None, .17 + (.06 if k % 2 == 0 else 0), .35)
        if b >= B_LIFT and b < B_STOP or b >= B_CTA:
            for k in (1, 3): E(t0 + k * BEAT, 'claps', 'solo', None, .32, -.2)
def chordhit(t, ch, v=.5):
    for p in PAD[ch]: E(t, 'violins_pizz', S.name(S.midi(p) + 12), .3, v, .2)
E(.32, 'timpani', 'G2', 1.0, .5); E(.32, 'glockenspiel', 'D6', 1.0, .35, .2)          # the stamp
E(L[2]['t0'] + .45, 'glockenspiel', 'G6', .8, .3, .2)                                  # the recognition card seats
E(HIT, 'timpani', 'D2', 1.4, .6); E(HIT, 'sus_cymbal', 'hit', None, .26); chordhit(HIT, CH[bar(HIT)], .5)
E(HIT, 'glockenspiel', 'B6', 1.2, .4, .2)
E(L[7]['t0'] + (L[7]['t1'] - L[7]['t0']) * .6, 'glockenspiel', 'D7', 1.0, .3, .2)     # "eligible"
E(L[10]['t0'] - .3, 'glockenspiel', 'G6', 1.0, .3, -.2)                                # Elbow Grease arrives
E(END, 'timpani', 'G2', 2.5, .45); E(END, 'sus_cymbal', 'hit', None, .22)
for p in ['G4', 'B4', 'D5', 'G5']: E(END, 'vibraphone', p, DUR - END - .3, .3, 0)
for p in ['G3', 'D4']: E(END, 'horn', p, DUR - END - .3, .24, 0, attack=.3, release=.5)
E(END, 'contrabass', 'G2', DUR - END - .3, .36, 0, attack=.2, release=.5)
mus = S.render(ev, dur=DUR)
def kick(v):
    d = .22; tt = t_(d); f = 60 + 70 * np.exp(-tt / .03)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .07) * v).astype(np.float32)
for b in range(NB):
    t0 = b * BAR
    if B_STOP <= b < B_CTA or t0 >= END: continue
    if b < B_GROOVE: add(mus, kick(.22), t0, 1, 0); continue
    for k in (0, 2): add(mus, kick(.36 if k == 0 else .26), t0 + k * BEAT, 1, 0)
for t in (.32, HIT, END): add(mus, kick(.5), t, 1, 0)
mus = S.room(mus, size=.32, mix=.12)
# the stop: digital silence for the breath before "Lekin…"
a, b2 = int(STOP * SR), int((STOP + .8) * SR); f = int(.08 * SR)
mus[a - f:a] *= np.linspace(1, 0, f)[:, None]; mus[a:b2] = 0
fade = int(.5 * SR); mus[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 2
mus *= .5 / max(1e-9, np.abs(mus).max())
os.makedirs(os.path.join(ROOT, 'music'), exist_ok=True)
sf.write(os.path.join(ROOT, 'music/score.wav'), mus[:int(DUR * SR)], SR, subtype='PCM_24')
har = [{'bar': b, 't0': b * BAR, 'chord': ch, 'notes': [S.midi(p) for p in PAD[ch]], 'root': S.midi(ROOT_[ch])} for b, ch in enumerate(CH)]
json.dump(har, open(os.path.join(ROOT, 'music/harmony.json'), 'w'))
json.dump({'stop': STOP, 'hit': HIT, 'end': END}, open(os.path.join(ROOT, 'music/cues.json'), 'w'))
print('score', mus.shape, 'stop', round(STOP, 2), 'hit', round(HIT, 2))
open(os.path.join(ROOT, 'music/credits.txt'), 'w', encoding='utf-8').write('\n'.join(S.credits(sorted({e['inst'] for e in ev}))))
