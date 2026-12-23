import subprocess,numpy as np,sys
def pcm(f):
    return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f,"-vn","-ac","1","-ar","8000","-f","s16le","-"],capture_output=True).stdout,dtype=np.int16).astype(float)
a=pcm(sys.argv[1]);b=pcm(sys.argv[2])
n=min(len(a),len(b));a=a[:n];b=b[:n]
# voice-band energy envelope correlation after best lag
from numpy.fft import rfft,irfft
L=1<<int(np.ceil(np.log2(2*n)))
c=irfft(rfft(a,L)*np.conj(rfft(b,L)),L)
lag=int(np.argmax(c));lag=lag if lag<L//2 else lag-L
print("lag_ms",lag/8, "peak_norm",c.max()/np.sqrt((a**2).sum()*(b**2).sum()))
