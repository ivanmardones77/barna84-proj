import sys,os
R=sys.argv[1]
p=os.path.join(R,'js/05-game.js'); s=open(p,encoding='utf-8').read()
def rep(a,b,tag):
    global s; assert s.count(a)==1,(tag,s.count(a)); s=s.replace(a,b,1)
# chiringuitos (edificios "custom") en 2.5D con el modo
rep("          if (b.custom) { this.drawCustomBuilding(ctx, b); return; }","          if (b.custom && !City25.active(b)) { this.drawCustomBuilding(ctx, b); return; }",'chiri')
# paseo marítimo con losa de piedra
rep("          const pano = SpriteAtlas.tex.tile_panot;","          const pano = (City25.groundSig() && City25.tex('losa_piedra')) || SpriteAtlas.tex.tile_panot;",'paseo')
# sombrillas y barca
rep("""            if (u.x < x0 - 40 || u.x > x1 + 40 || u.y < y0 - 40 || u.y > y1 + 40) return;
""","""            if (u.x < x0 - 40 || u.x > x1 + 40 || u.y < y0 - 40 || u.y > y1 + 40) return;
            if (City25.drawUmbrella(ctx, u)) return;
""",'umb')
rep("if (Math.abs(bx2 - cam.x) < hw + 80 && Math.abs(by2 - cam.y) < hh + 80) {","if (Math.abs(bx2 - cam.x) < hw + 80 && Math.abs(by2 - cam.y) < hh + 80 && !City25.drawBoat(ctx, bx2, by2, this.tick)) {",'boat')
open(p,'w',encoding='utf-8').write(s); print('OK playa')
