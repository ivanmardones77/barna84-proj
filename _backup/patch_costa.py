import sys,os
R=sys.argv[1]
def patch(f, pairs):
    p=os.path.join(R,f); s=open(p,encoding='utf-8').read()
    for a,b,tag in pairs:
        assert s.count(a)==1,(f,tag,s.count(a)); s=s.replace(a,b,1)
    open(p,'w',encoding='utf-8').write(s)
patch('js/05-game.js',[
 ("          ctx.fillStyle = this.patSand; ctx.fillRect(sx0, y0, Math.min(bx, 4000) - sx0, y1 - y0);",
  "          if (!City25.drawSand(ctx, sx0, y0, Math.min(bx, 4000) - sx0, y1 - y0)) { ctx.fillStyle = this.patSand; ctx.fillRect(sx0, y0, Math.min(bx, 4000) - sx0, y1 - y0); }",'arena'),
 ("          ctx.save(); ctx.fillStyle = 'rgba(150,120,70,0.5)'; poly(-26 + Math.sin(this.tick * 0.8) * 8); ctx.fill(); ctx.restore();",
  "          if (!City25.drawSea(ctx, poly, y0, y1, this.tick)) {\n          ctx.save(); ctx.fillStyle = 'rgba(150,120,70,0.5)'; poly(-26 + Math.sin(this.tick * 0.8) * 8); ctx.fill(); ctx.restore();",'mar1'),
 ("          for (let y = y0; y <= y1 + 24; y += 24) { const sxp = shoreX(Math.min(y, WORLD_H)) - 4 + Math.sin(this.tick * 1.1 + y * 0.02) * 6; y === y0 ? ctx.moveTo(sxp, y) : ctx.lineTo(sxp, y); }\n          ctx.stroke();",
  "          for (let y = y0; y <= y1 + 24; y += 24) { const sxp = shoreX(Math.min(y, WORLD_H)) - 4 + Math.sin(this.tick * 1.1 + y * 0.02) * 6; y === y0 ? ctx.moveTo(sxp, y) : ctx.lineTo(sxp, y); }\n          ctx.stroke(); }\n          City25.drawBeachDecor(ctx, x0, x1, y0, y1);",'mar2')])
patch('js/11-v7-interiores-mundo.js',[
 ("const k = 'cont' + (bi % 6); if (!V7I.ok(k)) return; ctx.drawImage",
  "if (City25.drawContainer(ctx, b, bi)) return; const k = 'cont' + (bi % 6); if (!V7I.ok(k)) return; ctx.drawImage",'cont'),
 ("[[1190, 3755], [2010, 3755], [560, 3755]].forEach(([gx, gy]) => { if (!inV(gx, gy)) return; const im",
  "[[1190, 3755], [2010, 3755], [560, 3755]].forEach(([gx, gy]) => { if (!inV(gx, gy)) return; if (City25.drawCrane(ctx, gx, gy)) return; const im",'grua')])
print('OK costa')
