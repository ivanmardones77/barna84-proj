import sys,os
R=sys.argv[1]
def patch(f, pairs):
    p=os.path.join(R,f); s=open(p,encoding='utf-8').read()
    for a,b,tag in pairs:
        assert s.count(a)==1,(f,tag,s.count(a)); s=s.replace(a,b,1)
    open(p,'w',encoding='utf-8').write(s)
# personajes de historia en 8 direcciones (pack 23B): v6bill recibe el objeto para saber hacia dónde mira y si anda
patch('js/10-v6-banda-fama-saga.js',[
 ("    const v6bill = (ctx, key, x, y, flip, bob, hh = 38) => {\n      if (!bob && (key === 'rubio' || key === 'toni' || key === 'mudo' || key === 'soplon') && CharArt.drawStory(ctx, key, x, y)) return;\n",
  "    const v6bill = (ctx, key, x, y, flip, bob, hh = 38, o) => {\n      if ((key === 'rubio' || key === 'toni' || key === 'mudo' || key === 'soplon') && CharArt.drawStory(ctx, key, x, y, o, !!bob)) return;\n",'bill'),
 ("if (bb && V6I.ok(bb)) v6bill(ctx, bb, o.x, o.y, pp.x < o.x, 0, 40); else if (tex) drawPerson(ctx, tex, o, false);",
  "if (bb && V6I.ok(bb)) v6bill(ctx, bb, o.x, o.y, pp.x < o.x, 0, 40, o); else if (tex) drawPerson(ctx, tex, o, false);",'npc')])
patch('js/05-game.js',[
 ("else if (p.bb && V6I.ok(p.bb)) v6bill(ctx, p.bb, p.x, p.y, Math.cos(p.angle) < -0.2, pMoving ? Math.sin((p.walkPhase || 0) * 2) * 1.2 : 0);",
  "else if (p.bb && V6I.ok(p.bb)) v6bill(ctx, p.bb, p.x, p.y, Math.cos(p.angle) < -0.2, pMoving ? Math.sin((p.walkPhase || 0) * 2) * 1.2 : 0, 38, p);",'calle')])
patch('js/09-v5-luz-golpe-cine.js',[
 ("if (V6I.ok('soplon')) v6bill(ctx, 'soplon', s.x, s.y, v5pos().x < s.x, 0, 40);",
  "if (V6I.ok('soplon')) v6bill(ctx, 'soplon', s.x, s.y, v5pos().x < s.x, 0, 40, Object.assign(s._o || (s._o = {}), { angle: Math.atan2(v5pos().y - s.y, v5pos().x - s.x) }));",'soplon')])
patch('js/11-v7-interiores-mundo.js',[
 ("if (V6I.ok('toni')) v6bill(ctx, 'toni', bx, 62, Math.cos(G.tick * 1.4) < 0, Math.abs(Math.sin(G.tick * 6)) * -3, 40); }",
  "if (V6I.ok('toni')) v6bill(ctx, 'toni', bx, 62, Math.cos(G.tick * 1.4) < 0, Math.abs(Math.sin(G.tick * 6)) * -3 - 0.01, 40, Object.assign(this._toni || (this._toni = {}), { angle: Math.cos(G.tick * 1.4) < 0 ? Math.PI : 0 })); }",'cabaret'),
 ("        if (this.b.type === 'corrupt_bar') CharArt.drawStory(ctx, 'vargas', 512, 104);\n        if (this.b.type === 'pharmacy') CharArt.drawStory(ctx, 'mancebo', 432, 128);",
  "        if (this.b.type === 'corrupt_bar') CharArt.drawStory(ctx, 'vargas', 512, 104, Object.assign(this._vg || (this._vg = {}), { angle: Math.atan2(this.P.y - 104, this.P.x - 512) }));\n        if (this.b.type === 'pharmacy') CharArt.drawStory(ctx, 'mancebo', 432, 128, Object.assign(this._mb || (this._mb = {}), { angle: Math.atan2(this.P.y - 128, this.P.x - 432) }));",'interiores')])
# la bailarina de La Gata Negra: sobre el escenario y por delante de él (antes quedaba tapada)
p=os.path.join(R,'js/11-v7-interiores-mundo.js'); t=open(p,encoding='utf-8').read()
lines=t.split('\n'); i=[k for k,l in enumerate(lines) if "this.b.type === 'cabaret') { const bx" in l]; assert len(i)==1
ln=lines.pop(i[0]).replace("v6bill(ctx, 'toni', bx, 62,","v6bill(ctx, 'toni', bx, 78,")
j=[k for k,l in enumerate(lines) if 'Int9.front(ctx, this); Int9.decor(ctx, this);' in l]; assert len(j)==1
lines.insert(j[0]+1, ln); open(p,'w',encoding='utf-8').write('\n'.join(lines))
print('OK historia8')
