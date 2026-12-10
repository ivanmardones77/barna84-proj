import sys,os
R=sys.argv[1]
p=os.path.join(R,'js/05-game.js'); s=open(p,encoding='utf-8').read()
def rep(a,b,tag):
    global s; assert s.count(a)==1,(tag,s.count(a)); s=s.replace(a,b,1)
# el rótulo de la gasolinera ya va en el dibujo 2.5D
rep("""          ctx.fillStyle = 'rgba(8,8,12,0.85)'; ctx.fillRect(st.x - 52, st.y - 66, 104, 16);
          ctx.fillStyle = '#facc15'; ctx.font = 'bold 11px Chakra Petch'; ctx.textAlign = 'center';
          ctx.fillText('⛽ GASOLINERA 24H', st.x, st.y - 54);""","""          if (!City25.on) {
          ctx.fillStyle = 'rgba(8,8,12,0.85)'; ctx.fillRect(st.x - 52, st.y - 66, 104, 16);
          ctx.fillStyle = '#facc15'; ctx.font = 'bold 11px Chakra Petch'; ctx.textAlign = 'center';
          ctx.fillText('⛽ GASOLINERA 24H', st.x, st.y - 54);
          }""",'stlabel')
# quiosco antiguo -> quiosco de prensa 2.5D
rep("""          if (pr.sprite && pr.sprite.indexOf('prop_dumpster') === 0 && City25.drawSprite(ctx, 'props/contenedor', pr.x, pr.y + 14, 0.42)) return;""",
"""          if (pr.sprite && pr.sprite.indexOf('prop_dumpster') === 0 && City25.drawSprite(ctx, 'props/contenedor', pr.x, pr.y + 14, 0.42)) return;
          if (pr.sprite === 'prop_kiosk' && City25.drawSprite(ctx, 'props/quiosco_prensa', pr.x, pr.y + 30, 0.5)) return;""",'kiosk')
# calles sin nombre (antes salía "undefined" en el HUD)
rep("rowNames: { 2: 'Ronda Litoral', 6: 'C/ Pallars', 11: 'Gran Via', 16: 'C/ Aragó', 21: 'Ronda de Dalt' },",
    "rowNames: { 2: 'Ronda Litoral', 6: 'C/ Pallars', 11: 'Gran Via', 16: 'C/ Aragó', 21: 'Ronda de Dalt', 26: 'C/ Nou de la Rambla', 31: 'Av. de les Drassanes', 36: 'Moll de la Fusta' },",'names')
open(p,'w',encoding='utf-8').write(s); print('OK street08 b')
