"""SRT from src/captions.js (same phrasing as the on-screen captions). Run in the project folder."""
import re
C = re.findall(r"\[([\d.]+), ([\d.]+), '(.*)'\],", open('src/captions.js', encoding='utf-8').read())
def ts(s):
    ms = int(round(float(s) * 1000)); return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
open('up-startup-policy_hinglish.srt', 'w', encoding='utf-8').write('\n'.join(f'{i+1}\n{ts(a)} --> {ts(min(float(b), 41.48))}\n{t}\n' for i, (a, b, t) in enumerate(C)))
print(len(C), 'cues')
