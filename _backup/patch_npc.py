import sys,os
R=sys.argv[1]
def patch(f, pairs):
    p=os.path.join(R,f); s=open(p,encoding='utf-8').read()
    for a,b,tag in pairs:
        assert s.count(a)==1,(f,tag,s.count(a)); s=s.replace(a,b,1)
    open(p,'w',encoding='utf-8').write(s)
# 1) Los edificios nuevos pisaban las líneas por las que caminan los peatones (a 11 px del bordillo):
#    los peatones chocaban y daban media vuelta sin parar. Se apartan lo justo.
patch('js/05-game.js',[
 ("mk({ id: 'sagrada_familia', type: 'decor', name: 'SAGRADA FAMÍLIA', tag: 'EN OBRAS', x: 1260, y: 22, w: 360,",
  "mk({ id: 'sagrada_familia', type: 'decor', name: 'SAGRADA FAMÍLIA', tag: 'EN OBRAS', x: 1272, y: 22, w: 336,",'sf'),
 ("x: 300, y: 18, w: 330, h: 150, wall: '#4a2f24'","x: 312, y: 18, w: 318, h: 150, wall: '#4a2f24'",'fb'),
 ("x: 1740, y: 26, w: 280, h: 140,","x: 1752, y: 26, w: 268, h: 140,",'sub'),
 ("x: 300, y: 1162, w: 360, h: 110,","x: 312, y: 1182, w: 336, h: 100,",'escola'),
 ("x: 8, y: 3170, w: 176, h: 150,","x: 8, y: 3170, w: 160, h: 150,",'ftex'),
 ("x: 8, y: 330, w: 176, h: 150,","x: 8, y: 330, w: 160, h: 150,",'patio'),
 ("x: 8, y: 760, w: 176, h: 110,","x: 8, y: 760, w: 160, h: 110,",'garajes'),
 ("x: 8, y: 1700, w: 176, h: 170,","x: 8, y: 1700, w: 160, h: 170,",'aband'),
 ("x: 8, y: 2180, w: 176, h: 170,","x: 8, y: 2180, w: 160, h: 170,",'bloque'),
 # 2) Anti "ping-pong": si un peatón tiene que dar media vuelta dos veces seguidas, cambia de acera en vez de
 #    quedarse yendo y viniendo delante del obstáculo.
 ("          if (n.blocked > 0.4) { n.dir = -n.dir; n.blocked = 0; }\n          return;",
  "          if (n.blocked > 0.4) {\n            n.blocked = 0; const now = this.tick;\n            if (n.lastRev !== undefined && now - n.lastRev < 4) { const ax = n.axis; p.nav = null; this.navSnap(p, ax); return; }\n            n.dir = -n.dir; n.lastRev = now;\n          }\n          return;",'pingpong')])
patch('js/03d-ciudad25d.js',[("['r21:props/p21_azotea', 96, 822]","['r21:props/p21_azotea', 88, 822]",'azotea')])
patch('js/05-game.js',[
 ("      navSnap(p) {\n        const K = TILE_SIZE; let best = null, bd = 1e9;\n        this.roadTileCols.forEach(",
  "      navSnap(p, avoid) {   // avoid: eje que no se quiere (para cambiar de acera al quedarse bloqueado)\n        const K = TILE_SIZE; let best = null, bd = 1e9;\n        if (avoid !== 'V') this.roadTileCols.forEach(",'snap1'),
 ("        this.roadTileRows.forEach(ri => [ri * K - 11, ri * K + K + 11].forEach(y => { const d = Math.abs(p.y - y); if (d < bd) { bd = d; best = { axis: 'H', line: y }; } }));\n        p.nav =",
  "        if (avoid !== 'H') this.roadTileRows.forEach(ri => [ri * K - 11, ri * K + K + 11].forEach(y => { const d = Math.abs(p.y - y); if (d < bd) { bd = d; best = { axis: 'H', line: y }; } }));\n        p.nav =",'snap2')])
print('OK npc')
