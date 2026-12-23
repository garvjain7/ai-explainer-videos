# sh tools/stills.sh name t1 t2 ...  -> stills/name.jpg
P="D:/AI Explainer Video/nidhi-sss-v5"; PY=/c/Users/hp/lemo-opuscar/.venv/Scripts/python.exe
N=$1; shift; rm -rf "$P/out/st"; mkdir -p "$P/out/st"
cd /c/Users/hp/lemo-opuscar && node core/render/still.mjs "$P" "$@" --size 1080x1920 --out "$P/out/st" >/dev/null || exit 1
cd "$P/out/st" && $PY -I /c/Users/hp/lemo-opuscar/core/render/sheet.py "$P/stills/$N.jpg" $(for t in "$@"; do printf 't_%s.jpg ' $t; done) --cols 6 --w 300
