"""Voice-over with AI4Bharat Indic Parler-TTS (Apache-2.0, runs locally on the CPU).
Each line of vo/lines.json is spoken from its Devanagari `say` text, steered by its own `mood`, in several takes (seeds).
Writes vo/takes/<id>_<k>.wav (trimmed, 24-bit). Pick the takes with tools/pick_takes.py.
Usage: .venv-tts/Scripts/python tools/tts_parler.py [takes=3] [ids...]"""
import sys, os, json
import numpy as np, soundfile as sf, torch
from parler_tts import ParlerTTSForConditionalGeneration
from transformers import AutoTokenizer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
L = json.load(open(os.path.join(ROOT, 'vo/lines.json'), encoding='utf-8'))
K = int(sys.argv[1]) if len(sys.argv) > 1 else 3
ONLY = set(sys.argv[2:])
SPEAKER = os.environ.get('SPEAKER', 'Rohit')
torch.set_num_threads(os.cpu_count() or 8)
M = 'ai4bharat/indic-parler-tts'
model = ParlerTTSForConditionalGeneration.from_pretrained(M).eval()
tok = AutoTokenizer.from_pretrained(M)
dtok = AutoTokenizer.from_pretrained(model.config.text_encoder._name_or_path)
SR = model.config.sampling_rate
out = os.path.join(ROOT, 'vo/takes'); os.makedirs(out, exist_ok=True)

def trim(x, thr=.012, pad=.06):
    a = np.abs(x); k = np.where(a > thr * a.max())[0]
    if not len(k): return x
    s, e = max(0, k[0] - int(pad * SR)), min(len(x), k[-1] + int(pad * SR))
    y = x[s:e].copy(); f = int(.01 * SR); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    return y

for l in L:
    if ONLY and l['id'] not in ONLY: continue
    desc = (f"{SPEAKER} speaks in {l['mood']}, with natural variation in pitch and clear emphasis. "
            "The recording is very clear, close-up, with no background noise.")
    d = dtok(desc, return_tensors='pt'); p = tok(l['say'], return_tensors='pt')
    for k in range(K):
        torch.manual_seed(1000 + 37 * k + int(l['id'][1:]))
        with torch.inference_mode():
            g = model.generate(input_ids=d.input_ids, attention_mask=d.attention_mask, prompt_input_ids=p.input_ids, prompt_attention_mask=p.attention_mask, do_sample=True, temperature=.9)
        x = trim(g.cpu().numpy().squeeze().astype(np.float32))
        sf.write(os.path.join(out, f"{l['id']}_{k}.wav"), x, SR, subtype='PCM_24')
        print(l['id'], k, round(len(x) / SR, 2), 's', flush=True)
