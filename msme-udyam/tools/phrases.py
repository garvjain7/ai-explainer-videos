"""Caption phrasing shared by the film and the SRT: clauses end at punctuation (and at the narration's em dash after "hain");
a long clause splits near its middle, never leaving 1–2 short words alone. Writes vo/phrases.json = [[first, last] word indices]."""
import json, re
W = json.load(open('vo/words_final.json', encoding='utf-8')); MAX = 32
ends = {i for i, w in enumerate(W) if re.search(r'[,.?:]$|"\.?$', w[0])}
ends |= {i for i, w in enumerate(W) if w[0] == 'hain' and W[i + 1][0] == 'lekin'}      # "hain—lekin"
clauses, a = [], 0
for i in range(len(W)):
    if i in ends or i == len(W) - 1: clauses.append((a, i)); a = i + 1
L = lambda a, b: sum(len(W[k][0]) + 1 for k in range(a, b + 1)) - 1
out = []
def split(a, b):
    if L(a, b) <= MAX + 6 or b - a < 3: out.append([a, b]); return
    best = min(range(a + 1, b), key=lambda k: abs(L(a, k - 1) - L(k, b)) + (0 if W[k - 1][0] in ('aur', 'ke', 'ki', 'ka', 'ko') else 0))
    # never end a line on a connective
    while best - 1 > a and W[best - 1][0] in ('aur', 'ke', 'ki', 'ka', 'ko', 'in', 'the', 'ek') and best - 1 > a + 1: best -= 1
    split(a, best - 1); split(best, b)
for a, b in clauses: split(a, b)
json.dump(out, open('vo/phrases.json', 'w'))
for a, b in out: print(f'{L(a, b):3d}  ' + ' '.join(W[k][0] for k in range(a, b + 1)) + ('—' if W[b][0] == 'hain' else ''))
