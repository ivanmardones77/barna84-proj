import sys,os
R=sys.argv[1]
p=os.path.join(R,'js/11-v7-interiores-mundo.js'); s=open(p,encoding='utf-8').read()
def rep(a,b,tag):
    global s; assert s.count(a)==1,(tag,s.count(a)); s=s.replace(a,b,1)
rep("const G = Game, P = G.player, d = this.defs()[b.type]; if (!d) return false;",
    "const G = Game, P = G.player, d = this.defs()[b.type]; if (!d) return false; Int9.extra(d, b.type);",'extra')
rep("        Int9.front(ctx, this);\n","        Int9.front(ctx, this); Int9.decor(ctx, this);\n",'decor')
open(p,'w',encoding='utf-8').write(s); print('OK interiores10')
