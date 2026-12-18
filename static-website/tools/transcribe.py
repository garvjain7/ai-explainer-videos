import sys, json
sys.stdout.reconfigure(encoding="utf-8")
from faster_whisper import WhisperModel
src, out = sys.argv[1], sys.argv[2]
m = WhisperModel(sys.argv[4], device="cpu", compute_type="int8")
segs, info = m.transcribe(src, language=sys.argv[3], word_timestamps=True, vad_filter=False, initial_prompt="Elbow Grease static website, Hinglish in Roman script.")
res=[]
for s in segs:
    res.append({"t0":s.start,"t1":s.end,"text":s.text,"words":[{"w":w.word,"t0":round(w.start,3),"t1":round(w.end,3)} for w in s.words]})
    print(f"{s.start:6.2f}-{s.end:6.2f} {s.text}")
json.dump(res, open(out,"w",encoding="utf-8"), ensure_ascii=False, indent=1)
