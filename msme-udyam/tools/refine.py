"""Snap each Whisper word start to the nearest energy dip just before it (within -0.2..+0.08 s), when the dip is a real gap."""
import json, subprocess, numpy as np
S = 16000; a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', 'assets/voiceover.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(S), '-'], capture_output=True).stdout, '<f4')
r = 20 * np.log10(np.sqrt(np.convolve(a ** 2, np.ones(320) / 320, 'same')[::160]) + 1e-6)
w = json.load(open('vo/words.json', encoding='utf-8')); prev = -1; n = 0
for x in w:
    t = x[1]; f0, f1 = max(0, int((t - .2) * 100), int(prev * 100) + 8), min(len(r), int((t + .08) * 100))
    if f1 > f0:
        m = f0 + int(np.argmin(r[f0:f1]))
        if r[m] < np.median(r[max(0, m - 30):m + 30]) - 6: x.append(round(t, 3)); x[1] = round(m / 100 + .02, 3); n += 1
    prev = x[1]
json.dump(w, open('vo/words_refined.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('snapped', n, 'of', len(w), ' voice end', np.where(r > -40)[0][-1] / 100)
print(' '.join(f'{x[0]}@{x[1]:.2f}' for x in w))
