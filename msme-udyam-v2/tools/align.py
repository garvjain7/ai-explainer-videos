"""Word timings: faster-whisper word timestamps, then mapped onto the exact script tokens (difflib)."""
import json, re, difflib, sys
from faster_whisper import WhisperModel
m = WhisperModel('small', device='cpu', compute_type='int8')
segs, _ = m.transcribe('assets/voiceover.mp3', language='hi', word_timestamps=True, beam_size=5,
  initial_prompt=open('vo/script.txt', encoding='utf-8').read().replace('\n', ' '))
W = [(w.word.strip(), round(w.start, 3), round(w.end, 3)) for s in segs for w in s.words]
json.dump(W, open('vo/words_whisper.json', 'w', encoding='utf-8'), ensure_ascii=False)
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
toks = open('vo/script.txt', encoding='utf-8').read().replace('—', ' — ').split()
toks = [t for t in toks if t != '—']
a = [norm(t) for t in toks]; b = [norm(w[0]) for w in W]
out = [None] * len(toks)
for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
    if tag == 'equal' or (i2 - i1) == (j2 - j1):
        for k in range(i2 - i1): out[i1 + k] = [W[j1 + k][1], W[j1 + k][2]]
    elif j2 > j1:
        t0, t1 = W[j1][1], W[j2 - 1][2]
        for k in range(i2 - i1): out[i1 + k] = [round(t0 + (t1 - t0) * k / (i2 - i1), 3), round(t0 + (t1 - t0) * (k + 1) / (i2 - i1), 3)]
miss = [toks[i] for i, o in enumerate(out) if o is None]
for i in range(len(out)):
    if out[i] is None: out[i] = out[i - 1] if i else [0, 0]
json.dump([[t, *o] for t, o in zip(toks, out)], open('vo/words.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('tokens', len(toks), 'whisper', len(W), 'unmatched', miss)
