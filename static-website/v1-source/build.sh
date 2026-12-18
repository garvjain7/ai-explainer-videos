#!/bin/sh
# Rebuild the Static Website reel end to end (Git Bash): sh build.sh [draft]
#   The ElevenLabs voiceover assets/voiceover.mp3 is never regenerated, retimed or re-pitched; scenes follow vo/timeline.json.
set -e
LIB=/c/Users/hp/lemo-opuscar
P="$(cd "$(dirname "$0")" && pwd)"
PY="$LIB/.venv/Scripts/python.exe"
export LIB PYTHONIOENCODING=utf-8
cd "$P"; mkdir -p audio/out out
(cd "$LIB" && node core/render/events.mjs "$P" --size 1080x1920 --q n=1 --out "$P/audio/out/events.json")
DUR=$("$PY" -c "import json;print(json.load(open('audio/out/events.json'))['dur'])"); export DUR
"$PY" -I audio/compose.py
"$PY" -I audio/foley.py audio/out/events.json audio/out/harmony.json audio/out/sfx.wav
"$PY" -I audio/mix.py audio/out/score.wav audio/out/sfx.wav audio/out/mix.wav
Q="n=6"; OUTN=static-website-final.mp4; [ "$1" = draft ] && { Q="n=1"; OUTN=out/draft.mp4; }
(cd "$LIB" && node core/render/video.mjs "$P" --size 1080x1920 --fps 30 --workers 3 --q "$Q" --out "$P/out/picture.mp4")
sh "$LIB/core/render/mux.sh" out/picture.mp4 audio/out/mix.wav "$OUTN" 30 0
"$PY" tools/srt.py
echo "done: $P/$OUTN"
