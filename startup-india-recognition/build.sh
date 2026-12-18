#!/bin/sh
# Rebuild "Startup India Recognition" end to end. Run from Git Bash: sh build.sh [voice] [draft]
#   voice  → regenerate the voiceover (Kokoro hm_omega, Hindi) before the rest
#   draft  → fast render (2 sub-frames) instead of the final quality
set -e
LIB=/c/Users/hp/lemo-opuscar
P="$(cd "$(dirname "$0")" && pwd)"
PY="$LIB/.venv/Scripts/python.exe"
export LIB PYTHONIOENCODING=utf-8
cd "$P"
if [ "$1" = voice ]; then
  "$PY" "$LIB/core/tts/tts.py" vo/lines_kokoro.json vo/raw   # vo/lines.json → vo/lines_kokoro.json is the input (Devanagari `say`, `speed`)
  "$PY" tools/pitch.py                                       # per-line pitch and tempo (emotion), inner pauses tightened
  TAKES=0 "$PY" tools/pick_takes.py .5                       # Whisper speech check, levelling → vo/<id>.wav, vo/dur.json
fi
"$PY" audio/vo_timeline.py                                   # → src/vo.js, vo/timeline.json, vo/cues.json
DUR=$("$PY" -c "import json;print(json.load(open('vo/timeline.json'))['dur'])"); export DUR
(cd "$LIB" && node core/render/events.mjs "$P" --size 1080x1920 --out "$P/out/events.json")
(cd "$LIB" && node "$P/tools/camspeed.mjs" "$P/out/camspeed.json")
"$PY" -I audio/compose.py
"$PY" -I audio/foley.py out/events.json out/camspeed.json music/harmony.json out/sfx.wav
"$PY" -I audio/mix.py music/score.wav out/sfx.wav out/mix.wav
Q="n=12"; [ "$2" = draft ] && Q="n=2"
(cd "$LIB" && node core/render/video.mjs "$P" --size 1080x1920 --fps 30 --workers 3 --q "$Q" --out "$P/out/picture.mp4")
sh "$LIB/core/render/mux.sh" out/picture.mp4 out/mix.wav startup-india-recognition.mp4 30 0
"$PY" "$LIB/core/render/srt.py" vo/cues.json subtitles_hinglish.srt 2>/dev/null || true
echo "done: $P/startup-india-recognition.mp4"
