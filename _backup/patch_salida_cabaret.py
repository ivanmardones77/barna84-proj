import sys,os
R=sys.argv[1]
p=os.path.join(R,'js/11-v7-interiores-mundo.js'); s=open(p,encoding='utf-8').read()
def rep(a,b,tag):
    global s; assert s.count(a)==1,(tag,s.count(a)); s=s.replace(a,b,1)
# la mesa de rumores del cabaret estaba encima del punto de entrada (x 280, y 300): pasa al lado derecho
rep("['mesa', 255, 250, 60, 50, '🤫', 'RUMORES 50 PTA'","['mesa', 420, 240, 60, 50, '🤫', 'RUMORES 50 PTA'",'mesa')
# protección general: si al entrar apareces dentro de un mueble, se busca el hueco libre más cercano
rep("        this.npcs = (d.npc || []).map(","""        { const p = this.P; if (this.solid(p.x, p.y, 9)) { let f = null; for (let r = 8; r < 260 && !f; r += 8) for (const [dx, dy] of [[r, 0], [-r, 0], [0, -r], [r, -r], [-r, -r]]) if (!this.solid(p.x + dx, p.y + dy, 9)) { f = [p.x + dx, p.y + dy]; break; } if (f) { p.x = f[0]; p.y = f[1]; } } }
        this.npcs = (d.npc || []).map(""",'safe')
open(p,'w',encoding='utf-8').write(s); print('OK salida cabaret')
