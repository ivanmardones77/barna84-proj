import sys,os
R=sys.argv[1]
p=os.path.join(R,'js/05-game.js'); s=open(p,encoding='utf-8').read()
def rep(a,b,tag):
    global s; assert s.count(a)==1,(tag,s.count(a)); s=s.replace(a,b,1)
# suelo del pack 08 al hornear (solo con #ciudad25d y el pack cargado)
rep("""                  g.drawImage(tileTex, (c - cc * CH) * TILE_SIZE, (r - cr * CH) * TILE_SIZE, TILE_SIZE, TILE_SIZE);""",
"""                  { const k8 = (isRowRoad || isColRoad) ? (isRowRoad && isColRoad ? 'cross' : 'road') : (tileTex === SpriteAtlas.tex.tile_descampado ? 'lot' : 'side'); const t8 = City25.groundTile(this, c, r, k8); if (t8) tileTex = t8; }
                  g.drawImage(tileTex, (c - cc * CH) * TILE_SIZE, (r - cr * CH) * TILE_SIZE, TILE_SIZE, TILE_SIZE);""",'tile')
rep("""              this._gc[key] = cv;""","""              City25.bakeChunk(g, this, cc * CS, cr * CS, CS);
              this._gc[key] = cv;""",'bake')
rep("Mundo.tile(30), Mundo.tile(34), this.vacantLots.length];","Mundo.tile(30), Mundo.tile(34), this.vacantLots.length, City25.groundSig()];",'sig')
rep("        this.renderRoadMarkings(ctx);\n","        if (!City25.ownMarkings()) this.renderRoadMarkings(ctx);\n",'marks')
rep("""          ctx.fillStyle = 'rgba(20,20,24,0.55)'; ctx.fillRect(st.x - 78, st.y - 46, 156, 92);""","""          if (!City25.drawStation(ctx, st)) {
          ctx.fillStyle = 'rgba(20,20,24,0.55)'; ctx.fillRect(st.x - 78, st.y - 46, 156, 92);""",'st1')
rep("""            ctx.fillStyle = '#facc15'; ctx.fillRect(st.x + dx - 2, st.y + 8, 4, 8);
          });""","""            ctx.fillStyle = '#facc15'; ctx.fillRect(st.x + dx - 2, st.y + 8, 4, 8);
          });
          }""",'st2')
# pack 08: dos edificios nuevos en la columna este
rep("""          mk({ id: 'carrer_call', type: 'decor', name: 'CARRER DEL CALL', tag: 'CIUTAT VELLA', x: 2240, y: 2615, w: 320, h: 260, wall: '#3d352e', roof: '#574b41', neonColor: '#fde68a' })""",
"""          mk({ id: 'carrer_call', type: 'decor', name: 'CARRER DEL CALL', tag: 'CIUTAT VELLA', x: 2240, y: 2615, w: 320, h: 260, wall: '#3d352e', roof: '#574b41', neonColor: '#fde68a' }),
          mk({ id: 'discoteca_nova', type: 'decor', name: 'DISCOTECA', tag: 'SÁBADO NOCHE', x: 2240, y: 1690, w: 320, h: 260, wall: '#2e1530', roof: '#46204a', neonColor: '#f0abfc' }),
          mk({ id: 'bar_port', type: 'decor', name: 'BAR DEL PORT', tag: 'TERRAZA', x: 2240, y: 3095, w: 320, h: 260, wall: '#3b3022', roof: '#544532', neonColor: '#fca5a5' })""",'newb')
open(p,'w',encoding='utf-8').write(s); print('OK street08')
