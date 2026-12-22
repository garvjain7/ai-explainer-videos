p='src/main.js'; s=open(p,encoding='utf-8').read()
a="const k = ease(t, 7.3 + i * .22, .3, out) * (1 - move); if (k <= 0) return;"
assert s.count(a)==1
s=s.replace(a,"const k = ease(t, 7.3 + i * .22, .3, out); if (k <= 0 || t >= 9.0) return;")
open(p,'w',encoding='utf-8',newline='\n').write(s)
