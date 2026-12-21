#!/bin/sh
# MSME Udyam v2 end to end (Git Bash): sh build.sh [draft]. Locked voice assets/voiceover.mp3 is used unaltered.
set -e
LIB=/c/Users/hp/lemo-opuscar
P="$(cd "$(dirname "$0")" && pwd)"
PY="$LIB/.venv/Scripts/python.exe"
export LIB PYTHONIOENCODING=utf-8
cd "$P"; mkdir -p audio/out out
(cd "$LIB" && node core/render/events.mjs "$P" --size 1080x1920 --q ssaa=1 --out "$P/audio/out/events.json")
DUR=$("$PY" -c "import json;print(json.load(open('audio/out/events.json'))['dur'])"); export DUR
"$PY" -I audio/compose.py
"$PY" -I audio/foley.py audio/out/events.json audio/out/harmony.json audio/out/sfx.wav
"$PY" -I audio/mix.py audio/out/score.wav audio/out/sfx.wav audio/out/mix.wav
Q="ssaa=2"; OUTN=msme-udyam-final-v2.mp4; [ "$1" = draft ] && { Q="ssaa=1"; OUTN=out/draft.mp4; }
(cd "$LIB" && node core/render/video.mjs "$P" --size 1080x1920 --fps 30 --workers 3 --q "$Q" --out "$P/out/picture.mp4")
sh "$LIB/core/render/mux.sh" out/picture.mp4 audio/out/mix.wav out/_mux.mp4 30 0
ffmpeg -y -v error -i out/_mux.mp4 -c:v copy -af "volume=0.1dB,alimiter=limit=0.82:level=false" -ar 48000 -c:a aac -b:a 256k -movflags +faststart "$OUTN"
echo "done: $P/$OUTN"
