import sys,os
R=sys.argv[1]
p=os.path.join(R,'js/05-game.js'); s=open(p,encoding='utf-8').read()
a="          ctx.fillStyle = this.patForest; ctx.fillRect(ax, y0, bx - ax, y1 - y0);"
assert s.count(a)==1
s=s.replace(a,"          if (!City25.drawMountain(ctx, ax, y0, bx, y1)) { ctx.fillStyle = this.patForest; ctx.fillRect(ax, y0, bx - ax, y1 - y0); }",1)
open(p,'w',encoding='utf-8').write(s); print('OK montana12')
