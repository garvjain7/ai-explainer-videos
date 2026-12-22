# stills + two contact sheets.  sh tools/stills.sh
P="D:/AI Explainer Video/up-startup-policy"; PY=/c/Users/hp/lemo-opuscar/.venv/Scripts/python.exe
rm -f "$P"/out/stills/t_*
A="1.8 3.4 4.8 6.2 8.0 10.6 13.4 15.0 16.4 17.6 19.0 20.1"; B="21.4 23.0 25.6 26.6 28.8 30.2 31.0 33.4 35.2 36.7 37.9 40.6"
cd /c/Users/hp/lemo-opuscar && node core/render/still.mjs "$P" $A $B --size 1080x1920 --out "$P/out/stills" >/dev/null || exit 1
cd "$P/out/stills"
$PY -I /c/Users/hp/lemo-opuscar/core/render/sheet.py ../v2a.jpg $(for t in $A; do printf 't_%s.jpg ' $t; done) --cols 4 --w 450
$PY -I /c/Users/hp/lemo-opuscar/core/render/sheet.py ../v2b.jpg $(for t in $B; do printf 't_%s.jpg ' $t; done) --cols 4 --w 450
