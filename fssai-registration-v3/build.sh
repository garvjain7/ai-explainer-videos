#!/bin/sh
# FSSAI reel v3 (Swiss Motion + Dark Keynote) end to end. Git Bash: sh build.sh [draft]
#   The voiceover vo_final/voiceover.mp3 is the supplied file, never regenerated or retimed; scenes follow vo_final/words.json via vo_final/timeline.json.
set -e
LIB=/c/Users/hp/lemo-opuscar
P="$(cd "$(dirname "$0")" && pwd)"
PY="$LIB/.venv/Scripts/python.exe"
export LIB PYTHONIOENCODING=utf-8
cd "$P"; mkdir -p audio2/out out
"$PY" -I tools/mk_timeline.py
(cd "$LIB" && node core/render/events.mjs "$P" --size 1080x1920 --out "$P/audio2/out/events.json")
DUR=$("$PY" -c "import json;print(json.load(open('audio2/out/events.json'))['dur'])"); export DUR
"$PY" -I audio2/compose2.py
"$PY" -I audio2/foley2.py audio2/out/events.json audio2/out/harmony.json audio2/out/sfx.wav
"$PY" -I audio2/mix2.py audio2/out/score.wav audio2/out/sfx.wav audio2/out/mix.wav
Q="n=8"; [ "$1" = draft ] && Q="n=1"
(cd "$LIB" && node core/render/video.mjs "$P" --size 1080x1920 --fps 30 --workers 3 --q "$Q" --out "$P/out/picture.mp4")
sh "$LIB/core/render/mux.sh" out/picture.mp4 audio2/out/mix.wav fssai-registration-v3-final.mp4 30 0
"$PY" -I tools/srt.py
echo "done: $P/fssai-registration-v3-final.mp4"
