import sys,os
R=sys.argv[1]
p=os.path.join(R,'js/05-game.js'); s=open(p,encoding='utf-8').read()
a="""        if (!this.trees) return;
        const cam = this.camera, hw"""
assert s.count(a)==1
s=s.replace(a,"""        if (!this.trees) return;
        if (City25.drawForest(ctx, this)) return;
        const cam = this.camera, hw""",1)
open(p,'w',encoding='utf-8').write(s); print('OK bosque')
