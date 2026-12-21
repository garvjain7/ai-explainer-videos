"""Hinglish SRT from vo/words_final.json (exact narration tokens), film time = voice + 0.33, same phrasing as the on-screen captions."""
import json, re
OFF = .33; W = json.load(open('vo/words_final.json', encoding='utf-8')); PH = [W[a:b + 1] for a, b in json.load(open('vo/phrases.json'))]
def ts(s):
    ms = int(round(s * 1000)); return f'{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}'
out = []
for i, p in enumerate(PH):
    a = p[0][1] + OFF - .05; b = (PH[i + 1][0][1] + OFF - .07) if i + 1 < len(PH) else p[-1][2] + OFF + .4
    txt = ' '.join(x[0] for x in p) + ('—' if p[-1][0] == 'hain' and i + 1 < len(PH) and PH[i + 1][0][0] == 'lekin' else '')
    out.append(f'{i + 1}\n{ts(a)} --> {ts(b)}\n{txt}\n')
open('msme-udyam_hinglish.srt', 'w', encoding='utf-8').write('\n'.join(out)); print(len(out), 'cues')
