import sys,os
R=sys.argv[1]
p=os.path.join(R,'js/05-game.js'); s=open(p,encoding='utf-8').read()
def rep(a,b,tag):
    global s; assert s.count(a)==1,(tag,s.count(a)); s=s.replace(a,b,1)
rep("        // Buildings with 2.5D Extruded Walls + Custom NB3 Rooftop Sprites\n",
    "        City25.drawGround(ctx, this);\n\n        // Buildings with 2.5D Extruded Walls + Custom NB3 Rooftop Sprites\n",'ground')
rep("""          const slTex = SpriteAtlas.tex.prop_streetlight;
          ctx.drawImage(slTex,""","""          if (City25.drawLamp(ctx, sl)) return;
          const slTex = SpriteAtlas.tex.prop_streetlight;
          ctx.drawImage(slTex,""",'lamp')
rep("""          const bTex = SpriteAtlas.tex.prop_booth;
          ctx.drawImage(bTex, bt.x - TW(bTex) / 2, bt.y - TH(bTex) / 2, TW(bTex), TH(bTex));""","""          const bTex = SpriteAtlas.tex.prop_booth;
          if (!City25.drawBooth(ctx, bt)) ctx.drawImage(bTex, bt.x - TW(bTex) / 2, bt.y - TH(bTex) / 2, TW(bTex), TH(bTex));""",'booth')
# la cabina del encargo 2 estaba en plena calzada vertical (x 1152-1248): pasa a la acera de la Caja de Ahorros
rep("id: 'booth_2', x: 1175, y: 985,","id: 'booth_2', x: 1100, y: 985,",'booth2')
open(p,'w',encoding='utf-8').write(s); print('OK ciudad25d v2')
