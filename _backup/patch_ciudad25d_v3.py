import sys,os
R=sys.argv[1]
def patch(f, pairs):
    p=os.path.join(R,f); s=open(p,encoding='utf-8').read()
    for a,b,tag in pairs:
        assert s.count(a)==1,(tag,s.count(a)); s=s.replace(a,b,1)
    open(p,'w',encoding='utf-8').write(s)
patch('js/05-game.js',[("""          const pTex = SpriteAtlas.tex[pr.sprite];
          if (pTex) ctx.drawImage(pTex, pr.x - TW(pTex) / 2, pr.y - TH(pTex) / 2, TW(pTex), TH(pTex));""","""          if (pr.sprite && pr.sprite.indexOf('prop_dumpster') === 0 && City25.drawSprite(ctx, 'props/contenedor', pr.x, pr.y + 14, 0.42)) return;
          const pTex = SpriteAtlas.tex[pr.sprite];
          if (pTex) ctx.drawImage(pTex, pr.x - TW(pTex) / 2, pr.y - TH(pTex) / 2, TW(pTex), TH(pTex));""",'dumpster')])
patch('js/11-v7-interiores-mundo.js',[("this.benches.forEach(s => { if (!inV(s.x, s.y)) return; if (V7I.ok('banco'))",
  "this.benches.forEach(s => { if (!inV(s.x, s.y)) return; if (City25.drawSprite(ctx, 'props/banco_madera', s.x, s.y + 10, 0.5)) {} else if (V7I.ok('banco'))",'bench')])
print('OK ciudad25d v3')
