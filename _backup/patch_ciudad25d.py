import sys,os
R=sys.argv[1]
p=os.path.join(R,'js/05-game.js'); s=open(p,encoding='utf-8').read()
a="          if (b.custom) { this.drawCustomBuilding(ctx, b); return; }\n"
assert s.count(a)==1; s=s.replace(a,a+"          if (City25.drawInside(ctx, b, this)) return;\n",1)
a="        // Bullets, Molotovs, Particles & Popups\n"
assert s.count(a)==1; s=s.replace(a,"        City25.drawOverhang(ctx, this);\n\n"+a,1)
open(p,'w',encoding='utf-8').write(s)
p=os.path.join(R,'index.html'); s=open(p,encoding='utf-8').read()
a='  <script src="js/03c-personajes.js"></script>\n'
assert s.count(a)==1; s=s.replace(a,a+'  <script src="js/03d-ciudad25d.js"></script>\n',1)
open(p,'w',encoding='utf-8').write(s); print('OK ciudad25d')
