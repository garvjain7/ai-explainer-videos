"""Subtitles from vo_final/timeline.json phrases (film time = voice time): fssai-registration_hinglish.srt"""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = json.load(open(os.path.join(ROOT, 'vo_final/timeline.json'), encoding='utf-8'))['phrases']
ts = lambda s: f"{int(s // 3600):02d}:{int(s % 3600 // 60):02d}:{int(s % 60):02d},{int(round(s % 1 * 1000)) % 1000:03d}"
out = []
for i, (a, b, s) in enumerate(P):
    nb = P[i + 1][0] if i + 1 < len(P) else b + .3; e = min(nb, b + .25)
    out.append(f"{i + 1}\n{ts(a)} --> {ts(e)}\n{s.replace('*', '')}\n")
open(os.path.join(ROOT, 'fssai-registration_hinglish.srt'), 'w', encoding='utf-8').write('\n'.join(out)); print('fssai-registration_hinglish.srt', len(out), 'cues')
