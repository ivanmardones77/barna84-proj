import sys,os
R=sys.argv[1]
p=os.path.join(R,'js/09-v5-luz-golpe-cine.js'); s=open(p,encoding='utf-8').read()
a="        ctx.translate(hx, hy); ctx.rotate(this.hd || 0);\n"
assert s.count(a)==1
s=s.replace(a,"        if (DirVeh.drawHeli(ctx, hx, hy, this.hd || 0, G.tick)) { ctx.restore(); return; }   // pack 22: helicóptero en 8 vistas\n"+a,1)
open(p,'w',encoding='utf-8').write(s); print('OK heli')
