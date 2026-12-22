"""Mix: the LOCKED ElevenLabs voiceover (assets/voiceover.mp3) placed at OFF, unaltered — no time-stretch, no pitch change, no compression, only a gain —
over the score (ducked ~10 dB while the voice speaks) and the foley (~4 dB under the voice). Stereo 48 kHz WAV, about −16 LUFS before mux.
Usage: mix.py <score.wav> <sfx.wav> <out.wav>   (DUR in env)"""
import sys, os, wave, subprocess, json
import numpy as np
from scipy.ndimage import maximum_filter1d, uniform_filter1d
sys.path.insert(0, os.path.join(os.environ['LIB'], 'core/audio'))
from sfx import SR, limit
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OFF = 0.0
def read(p, ch=2):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', str(ch), '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, '<f4').astype(np.float64).reshape(-1, ch)
N = int(float(os.environ['DUR']) * SR)
m, f = read(sys.argv[1]), read(sys.argv[2]); vo1 = read(os.path.join(ROOT, 'assets/voiceover.mp3'), 1)[:, 0]
fit = lambda x: x[:N] if len(x) >= N else np.vstack([x, np.zeros((N - len(x), 2))])
m, f = fit(m), fit(f)
vo = np.zeros(N); s = int(OFF * SR); n = min(len(vo1), N - s); vo[s:s + n] = vo1[:n]
act = (uniform_filter1d(np.abs(vo), int(.03 * SR)) > .02 * np.abs(vo).max()).astype(float)
act = uniform_filter1d(maximum_filter1d(act, int(.45 * SR)), int(.25 * SR))
g = 10 ** (-20 / 20) / max(1e-9, np.sqrt(np.mean(vo[act > .5] ** 2))); vo *= g          # one gain for the whole voice: speaking RMS ≈ −20 dBFS
duck = 1 - act * (1 - 10 ** (-10 / 20)); fduck = 1 - act * (1 - 10 ** (-4 / 20))
m *= 10 ** (-19 / 20) / max(1e-9, np.sqrt(np.mean(m ** 2)))                             # music bed level before ducking
for c in range(2): f[:, c] = limit(f[:, c] * .5, .3)
mix = vo[:, None] + m * duck[:, None] + f * fduck[:, None] * .9
pk = np.abs(mix).max(); print('peak before trim', round(pk, 3))
if pk > .95: mix *= .95 / pk
fn = os.path.join(ROOT, 'audio', 'out', '_lufs.wav')
def wr(p, x):
    with wave.open(p, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
wr(fn, mix); err = subprocess.run(['ffmpeg', '-nostats', '-i', fn, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; os.remove(fn)
import re; I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', err)[-1]); print('mix loudness', I, 'LUFS')
wr(sys.argv[3], mix); print('wrote', sys.argv[3], 'voice gain', round(20 * np.log10(g), 2), 'dB (gain only)')
