#!/bin/sh
# NIDHI SSS reel end to end (Git Bash): sh build.sh [draft]. Supplied voiceover assets/voiceover.mp3 is used unaltered (gain only).
# The delivered name is OUTN below: change it before rebuilding if you want to keep a previous version.
set -e
LIB=/c/Users/hp/lemo-opuscar; P="$(cd "$(dirname "$0")" && pwd -W 2>/dev/null || pwd)"; PY="$LIB/.venv/Scripts/python.exe"
export LIB PYTHONIOENCODING=utf-8 DUR=51.5
cd "$P"; mkdir -p audio/out out
(cd "$LIB" && node core/render/events.mjs "$P" --size 1080x1920 --out "$P/audio/out/events.json")
"$PY" -I audio/compose.py audio/out/score.wav
"$PY" -I audio/foley.py audio/out/events.json audio/out/sfx.wav
"$PY" -I audio/mix.py audio/out/score.wav audio/out/sfx.wav audio/out/mix.wav
Q="q=1"; OUTN=nidhi-sss-final.mp4; [ "$1" = draft ] && { Q="q=0"; OUTN=out/draft.mp4; }
(cd "$LIB" && node core/render/video.mjs "$P" --size 1080x1920 --fps 30 --workers 3 --q "$Q" --out "$P/out/picture.mp4")
sh "$LIB/core/render/mux.sh" out/picture.mp4 audio/out/mix.wav "$OUTN" 30 0
"$PY" -I tools/srt.py
echo "done: $P/$OUTN"
