import re,sys
s=open('src/captions.js',encoding='utf-8').read()
a=s.index('export const CAPS = [');b=s.index('];',a)
rows=re.findall(r"\[([\d.]+), ([\d.]+), '([^']*)'\]",s[a:b])
def ts(x):
    x=float(x);h=int(x//3600);m=int(x%3600//60);sec=x%60
    return '%02d:%02d:%06.3f'%(h,m,sec)
with open('nidhi-sss-v5_hinglish.srt','w',encoding='utf-8') as f:
    for i,(x,y,t) in enumerate(rows,1): f.write('%d\n%s --> %s\n%s\n\n'%(i,ts(x).replace('.',','),ts(y).replace('.',','),t.replace('*','')))
print(len(rows),'cues')
