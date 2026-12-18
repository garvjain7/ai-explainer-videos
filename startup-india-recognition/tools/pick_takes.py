"""Speech check and take selection. Every take in vo/takes/ is transcribed with faster-whisper (Hindi model, local) and compared with its line
(Devanagari `say`, or the Roman `text` if Whisper answers in Latin script). The best take per line (similarity, then a natural speaking rate,
no long inner gaps) is copied to vo/<id>.wav (mono 24 kHz, light compression, RMS-levelled); durations go to vo/dur.json, scores to vo/asr.json.
Exits 1 if any line's best take is under the threshold. Usage: <LIB>/.venv/Scripts/python tools/pick_takes.py [threshold=.62]"""
import sys, os, json, glob, re, difflib
import numpy as np, soundfile as sf
from faster_whisper import WhisperModel
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
L = json.load(open(os.path.join(ROOT, 'vo/lines.json'), encoding='utf-8'))
TH = float(sys.argv[1]) if len(sys.argv) > 1 else .62
model = WhisperModel(os.environ.get('WHISPER_MODEL', 'small'), device='cpu', compute_type='int8')
norm = lambda s: re.sub(r'[\s\.,!?।—\-–“”"\'’:;]+', '', s.lower())
def sim(a, b): return difflib.SequenceMatcher(None, norm(a), norm(b)).ratio()
def inner_gap(x, sr):
    e = np.sqrt(np.convolve(x ** 2, np.ones(int(.02 * sr)) / int(.02 * sr), 'same')); on = e > .03 * e.max(); best = run = 0
    for v in on[np.argmax(on):len(on) - np.argmax(on[::-1])]: run = 0 if v else run + 1; best = max(best, run)
    return best / sr
SR = 24000; dur = {}; rep = {}; bad = []
for l in L:
    best = None
    for f in sorted(glob.glob(os.path.join(ROOT, 'vo/takes', l['id'] + '_' + os.environ.get('TAKES', '*') + '.wav'))):
        x, sr = sf.read(f)
        if x.ndim > 1: x = x.mean(1)
        xp = np.concatenate([np.zeros(int(.4 * sr)), x, np.zeros(int(.3 * sr))]).astype(np.float32)
        if sr != 16000: xp = np.interp(np.arange(int(len(xp) * 16000 / sr)) * sr / 16000, np.arange(len(xp)), xp).astype(np.float32)
        hh = []
        for lang in ('hi', 'en'):   # Hinglish: Whisper may answer in Devanagari or in Latin script; keep the better reading
            segs, _ = model.transcribe(xp, language=lang, beam_size=5, vad_filter=False)
            h = ' '.join(s.text for s in segs).strip(); hh.append((max(sim(h, l['say']), sim(h, l['text'])), h))
        s, heard = max(hh)
        d = len(x) / sr; rate = len(norm(l['say'])) / d; gap = inner_gap(x, sr)
        score = s - (.15 if gap > .7 else 0) - (.1 if not (5 < rate < 22) else 0)
        print(l['id'], os.path.basename(f), round(d, 2), 's  sim', round(s, 2), ' gap', round(gap, 2), ' |', heard, flush=True)
        if best is None or score > best[0]: best = (score, f, x, sr, heard, s)
    if best is None: print('no takes for', l['id']); bad.append(l['id']); continue
    score, f, x, sr, heard, s = best
    if sr != SR: x = np.interp(np.arange(int(len(x) * SR / sr)) * sr / SR, np.arange(len(x)), x)
    # light compression (2:1 above −18 dBFS, 5 ms / 120 ms) then RMS to −20 dBFS
    env = np.abs(x); a, r = np.exp(-1 / (.005 * SR)), np.exp(-1 / (.12 * SR)); g = np.empty_like(env); e = 0
    for i, v in enumerate(env): e = a * e + (1 - a) * v if v > e else r * e + (1 - r) * v; g[i] = e
    th = 10 ** (-18 / 20); gain = np.where(g > th, (th * (g / th) ** .5) / np.maximum(g, 1e-9), 1); x = x * gain
    x *= 10 ** (-20 / 20) / max(1e-9, np.sqrt(np.mean(x[np.abs(x) > .01 * np.abs(x).max()] ** 2)))
    x = np.clip(x, -.99, .99)
    sf.write(os.path.join(ROOT, 'vo', l['id'] + '.wav'), x.astype(np.float32), SR, subtype='PCM_24')
    dur[l['id']] = round(len(x) / SR, 3); rep[l['id']] = {'take': os.path.basename(f), 'sim': round(s, 3), 'heard': heard}
    if s < TH: bad.append(l['id'])
json.dump(dur, open(os.path.join(ROOT, 'vo/dur.json'), 'w'), indent=1)
json.dump(rep, open(os.path.join(ROOT, 'vo/asr.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('picked:', {k: v['take'] for k, v in rep.items()})
print('below threshold:', bad)
sys.exit(1 if bad else 0)
