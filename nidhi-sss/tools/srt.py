"""SRT from src/film.js CAPS (same wording as the burned-in captions). Run in the project folder."""
import re
s = open('src/film.js', encoding='utf-8').read()
C = re.findall(r"\[(\d+\.\d+), (\d+\.\d+), '(.*?)'\]", s[s.index('export const CAPS'):s.index('export const CHAPTERS')])
def ts(x):
    ms = int(round(float(x) * 1000)); return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
open('nidhi-sss_hinglish.srt', 'w', encoding='utf-8').write('\n'.join(f'{i+1}\n{ts(a)} --> {ts(min(float(b), 51.49))}\n{t}\n' for i, (a, b, t) in enumerate(C)))
print(len(C), 'cues')
