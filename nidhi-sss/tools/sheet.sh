#!/bin/sh
# usage: sh tools/sheet.sh out.jpg t1 t2 ...   (renders stills then a contact sheet)
LIB=/c/Users/hp/lemo-opuscar; P="D:/AI Explainer Video/nidhi-sss"; O=$1; shift
rm -rf "$P/stills/tmp"; mkdir -p "$P/stills/tmp"
(cd $LIB && node core/render/still.mjs "$P" "$@" --size 1080x1920 --out "$P/stills/tmp" >/dev/null) || exit 1
cd "$P/stills/tmp" && $LIB/.venv/Scripts/python.exe -I $LIB/core/render/sheet.py ../$O $(ls *.jpg | sort -t_ -k2 -n) --cols ${COLS:-6} --w ${W:-300}
