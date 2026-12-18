"""Subtitles for v2 from vo_final/timeline.json phrases (film time = voice + 0.35): subtitles_hinglish_final.srt"""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OFF = .35
P = json.load(open(os.path.join(ROOT, 'vo_final/timeline.json'), encoding='utf-8'))['phrases']
ts = lambda s: f"{int(s // 3600):02d}:{int(s % 3600 // 60):02d}:{int(s % 60):02d},{int(round(s % 1 * 1000)) % 1000:03d}"
out = []
for i, (a, b, s) in enumerate(P):
    nb = P[i + 1][0] if i + 1 < len(P) else b + .3; e = min(nb, b + .25)
    out.append(f"{i + 1}\n{ts(a + OFF)} --> {ts(e + OFF)}\n{s.replace('*', '')}\n")
open(os.path.join(ROOT, 'subtitles_hinglish_final.srt'), 'w', encoding='utf-8').write('\n'.join(out)); print('subtitles_hinglish_final.srt', len(out), 'cues')
