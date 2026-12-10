import sys,os
R=sys.argv[1]
p=os.path.join(R,'js/11-v7-interiores-mundo.js'); s=open(p,encoding='utf-8').read()
def rep(a,b,tag):
    global s; assert s.count(a)==1,(tag,s.count(a)); s=s.replace(a,b,1)
rep("ctx.clip(); this.floor(ctx, d.floor, W, H); ctx.restore();","ctx.clip(); if (!Int9.floor(ctx, d.floor, W, H)) this.floor(ctx, d.floor, W, H); ctx.restore();",'floor')
rep("ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fillRect(-14, -6, W + 28, 6);","ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fillRect(-14, -6, W + 28, 6); Int9.wall(ctx, this.b.type, W);",'wall')
rep("const [k, x, y, iw, ih, ic, lab] = it, spr = V7I.ok('mueble_' + k) ? V7I['mueble_' + k] : null;",
    "const [k, x, y, iw, ih, ic, lab] = it, s9 = Int9.sprite(k, it, this.b.type), spr = s9 ? null : (V7I.ok('mueble_' + k) ? V7I['mueble_' + k] : null);",'spr')
rep("if (!spr) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x + 4, y + 5, iw, ih); }","if (!spr && !s9) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x + 4, y + 5, iw, ih); }",'shadow')
rep("          if (spr) {\n            const vert","          if (s9) Int9.drawItem(ctx, it, s9);\n          else if (spr) {\n            const vert",'draw')
rep("if (ic && !spr) {","if (ic && !spr && !s9) {",'icon')
rep("        if (hot && hot[6]) {","        Int9.front(ctx, this);\n        if (hot && hot[6]) {",'front')
open(p,'w',encoding='utf-8').write(s)
p=os.path.join(R,'index.html'); t=open(p,encoding='utf-8').read()
a='  <script src="js/03d-ciudad25d.js"></script>\n'; assert t.count(a)==1
t=t.replace(a,a+'  <script src="js/03e-interiores.js"></script>\n',1); open(p,'w',encoding='utf-8').write(t)
print('OK interiores09')
