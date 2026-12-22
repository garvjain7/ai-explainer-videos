"""SRT from vo/words.json, phrased exactly like the on-screen captions (src/main.js phrases())."""
import json, re, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = json.load(open(os.path.join(R, 'vo/words.json'), encoding='utf-8'))
P = json.load(open(os.path.join(R, 'vo/phrases.json')))
out = []
for w in W:
    if w[0] in P: out.append([])
    out[-1].append(w)
def ts(s):
    ms = int(round(s * 1000)); return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
cues = [(p[0][0], min(out[i+1][0][0] - .02, p[-1][1] + .5) if i+1 < len(out) else min(50.5, p[-1][1] + .5), ' '.join(x[2] for x in p)) for i, p in enumerate(out)]
open(os.path.join(R, 'fssai-registration_hinglish.srt'), 'w', encoding='utf-8').write('\n'.join(f'{i+1}\n{ts(a)} --> {ts(b)}\n{t}\n' for i, (a, b, t) in enumerate(cues)))
print(len(cues), 'cues')
