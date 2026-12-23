"""One-off: adapt the copied Startup India v2 audio scripts to the FSSAI reel (OFF = 0, new section cues). Already applied once; safe to re-run."""
import os, re
HERE = os.path.dirname(os.path.abspath(__file__))
m = open(os.path.join(HERE, 'mix2.py'), encoding='utf-8').read().replace("OFF = .35", "OFF = 0")
open(os.path.join(HERE, 'mix2.py'), 'w', encoding='utf-8').write(m)
