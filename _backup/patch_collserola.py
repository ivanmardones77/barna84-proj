import sys,os
R=sys.argv[1]
p=os.path.join(R,'js/05-game.js'); s=open(p,encoding='utf-8').read()
def rep(a,b,tag):
    global s; assert s.count(a)==1,(tag,s.count(a)); s=s.replace(a,b,1)
rep("ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = '#5a5340'; ctx.lineWidth = wd + 12; ctx.stroke();",
    "ctx.lineJoin = 'round'; ctx.lineCap = 'round'; const ag = City25.arcen(ctx); ctx.strokeStyle = ag || '#5a5340'; ctx.lineWidth = wd + (ag ? 26 : 12); ctx.stroke();",'arcen')
rep("          road(this.mtRoad, 84); road(this.mtSpur, 70);",
    "          City25.drawMtPaths(ctx);\n          road(this.mtRoad, 84); road(this.mtSpur, 70);",'caminos')
open(p,'w',encoding='utf-8').write(s); print('OK collserola')
