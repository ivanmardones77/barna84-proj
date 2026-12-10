import sys,os
R=sys.argv[1]
def rd(p): return open(os.path.join(R,p),encoding='utf-8').read()
def wr(p,s): open(os.path.join(R,p),'w',encoding='utf-8').write(s)
def rep(s,a,b,tag):
    assert s.count(a)==1,(tag,s.count(a)); return s.replace(a,b,1)
# 01: guardar los char_* por defecto antes de restaurar importaciones NB3
s=rd('js/01-sprites.js')
s=rep(s,"this.loadDefaultArt().then(() => this.restoreSavedSprites());",
 "this.loadDefaultArt().then(() => { if (typeof CharArt !== 'undefined') CharArt.captureDefaults(); this.restoreSavedSprites(); });",'01')
wr('js/01-sprites.js',s)
# 03: retrato por defecto si no hay uno NB3 guardado
s=rd('js/03-config.js')
s=rep(s,"try { return localStorage.getItem('nb3_portrait_' + charId); } catch (e) { return null; }",
 "let v = null; try { v = localStorage.getItem('nb3_portrait_' + charId); } catch (e) {}\n      return v || (typeof CharArt !== 'undefined' && CharArt.on && CharArt.portraits[charId]) || null;",'03')
wr('js/03-config.js',s)
# 05: jugador, peatones y retrato del HUD (solo se toca el DOM cuando cambia)
s=rd('js/05-game.js')
s=rep(s,"""          if (hiP) drawPerson(ctx, pTex, this.player, this.player.isMoving, (c, ww, hh) => {""",
"""          const pWeapon = (c, ww, hh) => {""",'05a')
s=rep(s,"""            c.drawImage(it, -iw * 0.15, -ih / 2, iw, ih); c.restore();
          });
          else {""","""            c.drawImage(it, -iw * 0.15, -ih / 2, iw, ih); c.restore();
          };
          if (CharArt.drawCrew(ctx, CharArt.crewIdOf(this.player.charIdx), this.player, pWeapon)) {}
          else if (hiP) drawPerson(ctx, pTex, this.player, this.player.isMoving, pWeapon);
          else {""",'05b')
s=rep(s,"""          if (p.bb && V6I.ok(p.bb)) v6bill(ctx, p.bb, p.x, p.y, Math.cos(p.angle) < -0.2, pMoving ? Math.sin((p.walkPhase || 0) * 2) * 1.2 : 0);
          else if (hi) drawPerson(ctx, tex, p, pMoving);""","""          const atlasNPC = CharArt.drawNPC(ctx, p, pMoving, roleKey);
          if (atlasNPC) {}
          else if (p.bb && V6I.ok(p.bb)) v6bill(ctx, p.bb, p.x, p.y, Math.cos(p.angle) < -0.2, pMoving ? Math.sin((p.walkPhase || 0) * 2) * 1.2 : 0);
          else if (hi) drawPerson(ctx, tex, p, pMoving);""",'05c')
s=rep(s,"""          if (p.abuela && SPR.ok('abuela_caminando')) {""","""          if (atlasNPC) {
            if (p.abuela && p.bag && SPR.ok('abuela_bolso') && Math.hypot(this.player.x - p.x, this.player.y - p.y) < 130) ctx.drawImage(SPR.abuela_bolso, p.x - 7, p.y - 32 + Math.sin(this.tick * 4) * 2, 14, 14);
          } else if (p.abuela && SPR.ok('abuela_caminando')) {""",'05d')
s=rep(s,"""        if (portraitUrl) { pImg.src = portraitUrl; pImg.style.display = 'block'; pFb.style.display = 'none'; }
        else { pImg.style.display = 'none'; pFb.style.display = 'inline'; }""","""        if (this._hudPortrait !== portraitUrl) {
          this._hudPortrait = portraitUrl;
          if (portraitUrl) { pImg.src = portraitUrl; pImg.style.display = 'block'; pFb.style.display = 'none'; }
          else { pImg.style.display = 'none'; pFb.style.display = 'inline'; }
        }""",'05e')
wr('js/05-game.js',s)
# 11: interiores
s=rd('js/11-v7-interiores-mundo.js')
s=rep(s,"ctx.fill(); if (tex) drawPerson(ctx, tex, n, false); else {","ctx.fill(); if (CharArt.drawNPC(ctx, n, false, n.role)) {} else if (tex) drawPerson(ctx, tex, n, false); else {",'11a')
s=rep(s,"if (ptex) drawPerson(ctx, ptex, p, p.mv); else {","if (CharArt.drawCrew(ctx, CharArt.crewIdOf(G.player.charIdx), p)) {} else if (ptex) drawPerson(ctx, ptex, p, p.mv); else {",'11b')
wr('js/11-v7-interiores-mundo.js',s)
s=rd('index.html')
s=rep(s,'  <script src="js/03b-vehiculos-dir.js"></script>\n','  <script src="js/03b-vehiculos-dir.js"></script>\n  <script src="js/03c-personajes.js"></script>\n','idx')
wr('index.html',s)
print('OK')
