# full render, then checks.  sh tools/verify.sh
set -e
cd "D:/AI Explainer Video/up-startup-policy"; PY=/c/Users/hp/lemo-opuscar/.venv/Scripts/python.exe
sh build.sh > out/build.log 2>&1 || { tail -30 out/build.log; exit 1; }
tail -7 out/build.log
V=up-startup-policy-final-v2.mp4
$PY -I ../qa/motion_audit.py up $V out/stills | grep -E "static|low|jumps"
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration -of compact $V
ffmpeg -y -v error -i $V -vf "fps=2,scale=216:-1,tile=8x6" -frames:v 1 out/v2-first.jpg </dev/null
ffmpeg -y -v error -ss 24 -i $V -vf "fps=2,scale=216:-1,tile=8x5" -frames:v 1 out/v2-second.jpg </dev/null
