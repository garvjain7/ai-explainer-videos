import json, re, sys
W = json.load(open(sys.argv[1], encoding='utf-8'))
C = re.findall(r"\[([\d.]+), ([\d.]+), '(.*)'\],", open('src/captions.js', encoding='utf-8').read())
res = []
for a, b, text in C:
    a, b = float(a), float(b); ws = text.split(); tot = sum(len(w) + 2 for w in ws); acc = 0
    heard = [w for w in W if a - .1 <= w[0] < b - .02]
    acc_t = []
    for w in ws:
        acc_t.append(a + (b - a) * .82 * acc / tot - .06); acc += len(w) + 2
    if len(heard) >= 2:   # compare by relative position in the line (scripts differ: Devanagari vs Latin)
        for i, t in enumerate(acc_t):
            j = round(i * (len(heard) - 1) / max(1, len(ws) - 1))
            res.append((abs(t - heard[j][0]), t - heard[j][0], ws[i], a))
res.sort(reverse=True)
n = len(res); print('words', n, 'mean', round(sum(r[0] for r in res) / n, 2), 'over 0.3s', sum(r[0] > .3 for r in res), 'over 0.5s', sum(r[0] > .5 for r in res))
for r in res[:8]: print(round(r[1], 2), r[2], 'line at', r[3])
