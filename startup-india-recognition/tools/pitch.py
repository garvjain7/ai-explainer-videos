"""Per-line pitch (semitones from vo/lines.json `pitch`) with ffmpeg's rubberband, formants preserved: vo/raw/<id>_<k>.wav → vo/takes/."""
import json, os, glob, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = {l['id']: (l.get('pitch', 0), l.get('tempo', 1)) for l in json.load(open(os.path.join(ROOT, 'vo/lines.json'), encoding='utf-8'))}
os.makedirs(os.path.join(ROOT, 'vo/takes'), exist_ok=True)
for f in sorted(glob.glob(os.path.join(ROOT, 'vo/raw', 'v*_*.wav'))):
    b = os.path.basename(f); st, tp = P[b.split('_')[0]]; r = 2 ** (st / 12)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af', f'rubberband=pitch={r:.5f}:tempo={tp:.4f}:formant=preserved:transients=crisp:detector=percussive', '-ar', '24000', os.path.join(ROOT, 'vo/takes', b)], check=True)
# tighten pauses inside a line: any silence longer than 0.24 s is shortened to 0.16 s
import numpy as np, soundfile as sf
for f in sorted(glob.glob(os.path.join(ROOT, 'vo/takes', 'v*_*.wav'))):
    x, sr = sf.read(f); x = x if x.ndim == 1 else x.mean(1)
    w = int(.01 * sr); e = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, 'same')); quiet = e < .04 * e.max()
    keep = np.ones(len(x), bool); i = 0
    while i < len(x):
        if quiet[i]:
            j = i
            while j < len(x) and quiet[j]: j += 1
            if j - i > .24 * sr and i > 0 and j < len(x): c = (i + j) // 2; h = int(.08 * sr); keep[i:c - h] = False; keep[c + h:j] = False
            i = j
        else: i += 1
    sf.write(f, x[keep], sr, subtype='PCM_24')
print('pitched and tightened', len(P), 'lines')
