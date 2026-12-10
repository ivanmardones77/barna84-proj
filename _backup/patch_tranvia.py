import sys,os
R=sys.argv[1]
p=os.path.join(R,'js/09-v5-luz-golpe-cine.js'); s=open(p,encoding='utf-8').read()
def rep(a,b,tag):
    global s; assert s.count(a)==1,(tag,s.count(a)); s=s.replace(a,b,1)
rep("this.tram.stops.forEach((sy, i) => { if (sy < y0 - 40 || sy > y1 + 40) return; ctx.fillStyle",
    "this.tram.stops.forEach((sy, i) => { if (sy < y0 - 40 || sy > y1 + 40) return; if (City25.drawTramStop(ctx, X, sy)) return; ctx.fillStyle",'parada')
rep("          ctx.save(); ctx.translate(t.x + 5, t.y + 7); ctx.rotate(Math.PI / 2);",
    "          if (!City25.drawTram(ctx, t)) {\n          ctx.save(); ctx.translate(t.x + 5, t.y + 7); ctx.rotate(Math.PI / 2);",'tram1')
rep("if (V5I.ok('tram')) ctx.drawImage(V5I.tram, -78, -21, 156, 42); else { ctx.fillStyle = '#1d4ed8'; ctx.fillRect(-76, -19, 152, 38); }\n          ctx.restore();",
    "if (V5I.ok('tram')) ctx.drawImage(V5I.tram, -78, -21, 156, 42); else { ctx.fillStyle = '#1d4ed8'; ctx.fillRect(-76, -19, 152, 38); }\n          ctx.restore(); }",'tram2')
open(p,'w',encoding='utf-8').write(s); print('OK tranvia')
