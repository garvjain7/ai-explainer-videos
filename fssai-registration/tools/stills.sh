# sh tools/stills.sh "<times>" <sheetname>
P="D:/AI Explainer Video/fssai-registration"; PY=/c/Users/hp/lemo-opuscar/.venv/Scripts/python.exe
cd /c/Users/hp/lemo-opuscar && node core/render/still.mjs "$P" $1 --size 1080x1920 --q ssaa=1 --out "$P/out/stills" >"$P/out/stills.log" 2>&1 || { tail -15 "$P/out/stills.log"; exit 1; }
cd "$P/out/stills" && $PY -I /c/Users/hp/lemo-opuscar/core/render/sheet.py ../$2.jpg $(for t in $1; do printf 't_%s.jpg ' $t; done) --cols 4 --w 450
