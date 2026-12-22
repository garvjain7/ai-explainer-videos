"""Motion + contact-sheet audit of a finished film. Needs ffmpeg on PATH, numpy, Pillow.
Usage: python -I qa/motion_audit.py <name> <video> <existing_out_dir>
Prints near-static and low-motion stretches and writes 1 fps sheets. The numbers find places to look; they are not a quality score."""
import sys, subprocess, numpy as np
from PIL import Image, ImageDraw
name, src, out = sys.argv[1], sys.argv[2], sys.argv[3]
W,H=135,240
raw=subprocess.run(['ffmpeg','-v','error','-i',src,'-vf',f'scale={W}:{H}','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
a=np.frombuffer(raw,np.uint8).reshape(-1,H,W,3).astype(np.int16)
d=np.abs(np.diff(a,axis=0)).mean(axis=(1,2,3))
# changed-pixel fraction (luma delta > 6)
g=a.mean(axis=3); ch=(np.abs(np.diff(g,axis=0))>6).mean(axis=(1,2))
n=len(a); dur=n/30
def runs(m,minlen):
    r=[];s=None
    for i,v in enumerate(list(m)+[False]):
        if v and s is None:s=i
        if not v and s is not None:
            if i-s>=minlen:r.append((round(s/30,1),round(i/30,1)))
            s=None
    return r
still=runs(ch<0.004,30); low=runs(ch<0.02,45)
jumps=[round((i+1)/30,2) for i in range(len(d)) if ch[i]>0.45]
print(f'{name} dur={dur:.1f} mean_changed={ch.mean()*100:.1f}% median={np.median(ch)*100:.1f}%')
print('  near-static >=1s:',still,' total',round(sum(e-s for s,e in still),1))
print('  low-motion (<2% px) >=1.5s:',low,' total',round(sum(e-s for s,e in low),1))
print('  big frame jumps:',len(jumps),jumps[:40])
print('  activity per second (% px changed):',[int(round(ch[i:i+30].mean()*100)) for i in range(0,len(ch),30)])
# sheets at 1 fps (frame at .5s)
big=subprocess.run(['ffmpeg','-v','error','-i',src,'-vf','fps=1:start_time=0:round=down,scale=300:533','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
f=np.frombuffer(big,np.uint8).reshape(-1,533,300,3)
per=24
for k in range(0,len(f),per):
    part=f[k:k+per]; rows=(len(part)+7)//8
    sh=Image.new('RGB',(8*306,rows*558),(255,0,255))
    dr=ImageDraw.Draw(sh)
    for j,fr in enumerate(part):
        x,y=(j%8)*306,(j//8)*558
        sh.paste(Image.fromarray(fr),(x,y+22)); dr.rectangle([x,y,x+300,y+21],fill=(0,0,0)); dr.text((x+6,y+6),f'{k+j}s',fill=(255,255,255))
    sh.save(f'{out}/{name}_{k//per}.jpg',quality=82)
