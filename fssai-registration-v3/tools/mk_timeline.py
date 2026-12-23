"""Caption phrases for the FSSAI reel from the SUPPLIED word timestamps (vo_final/words.json: [start, end, word] x 117).
Each phrase = (first word index, last word index, Roman-Hinglish text; *…* = keyword marked in yellow). Writes vo_final/timeline.json (voice-time seconds)."""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = json.load(open(os.path.join(ROOT, 'vo_final/words.json'), encoding='utf-8'))
assert len(W) == 117, len(W)
P = [
 (0, 1, 'Cloud *kitchen*,'), (2, 5, '*bakery*, cafe ya *restaurant*.'),
 (6, 11, 'Bina sahi *FSSAI registration* ya licence'), (12, 16, 'ke food business shuru karna'), (17, 20, 'ek *legal risk* hai.'),
 (21, 23, 'Galat licence *category*'), (24, 26, 'ya incomplete *documentation*'), (27, 29, 'ki wajah se'),
 (30, 32, 'application mein *queries*'), (33, 37, 'aur *delays* aa sakte hain.'),
 (38, 40, 'Business ki *category*,'), (41, 42, 'annual *turnover*'), (43, 45, 'aur operating *scale*'), (46, 48, 'ke hisaab se'),
 (49, 50, '*Basic Registration*,'), (51, 52, '*State Licence*'), (53, 55, 'ya *Central Licence*'), (56, 59, 'ki requirement hoti hai.'),
 (60, 63, '*Elbow Grease* Business Solutions'), (64, 66, 'aapke liye complete'), (67, 70, '*FSSAI registration* aur *licensing*'), (71, 74, 'process *handle* karta hai —'),
 (75, 77, 'sahi *category* selection'), (78, 80, 'se lekar *documentation*,'), (81, 83, '*filing* aur licence'), (84, 86, '*prapt* karne tak.'),
 (87, 91, '*Naya* FSSAI licence banwana ho,'), (92, 94, 'ya *existing* licence'), (95, 99, '*renew* ya *upgrade* karwana ho —'), (100, 102, 'humse *connect* karein.'),
 (103, 106, 'Apne food business ki'), (107, 108, '*FSSAI* registration'), (109, 112, 'aur licensing ke liye'), (113, 115, 'neeche *comment* karein'), (116, 116, '“*FSSAI*”.'),
]
used = [i for a, b, _ in P for i in range(a, b + 1)]
assert used == list(range(117)), 'phrases must cover every word exactly once, in order'
ph = [[round(W[a][0], 2), round(W[b][1], 2), s] for a, b, s in P]
json.dump({'_note': 'Voice-time phrases from the supplied word-level timestamps (vo_final/words.json). Film time = voice time (OFF = 0).', 'phrases': ph}, open(os.path.join(ROOT, 'vo_final/timeline.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(ph), 'phrases;', ph[0], ph[-1])
