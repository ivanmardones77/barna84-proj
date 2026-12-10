import sys,os
R=sys.argv[1]
def patch(f, pairs):
    p=os.path.join(R,f); s=open(p,encoding='utf-8').read()
    for a,b,tag in pairs:
        assert s.count(a)==1,(f,tag,s.count(a)); s=s.replace(a,b,1)
    open(p,'w',encoding='utf-8').write(s)
# La banda solo dispara a quien está atacando al protagonista (misma regla que usan los enemigos para abrir fuego)
patch('js/10-v6-banda-fama-saga.js',[
 ("      ped(id) { return Game.peds.find(p => p.crew === id); },",
  """      ped(id) { return Game.peds.find(p => p.crew === id); },
      // ¿Este enemigo va a por el protagonista ahora mismo? Policía con calentón, rival provocado, en guerra o cazador,
      // y dentro de su distancia de ataque. Los demás (rivales tranquilos, controles, esquinas ya conquistadas) se dejan en paz.
      threat(o) {
        const G = Game, P = G.player, pos = P.inVehicle || P;
        if (o.crew || o.fctrl || o.hp <= 0) return false;
        if (o.role === 'police') return P.calenton >= 1 && Math.hypot(o.x - pos.x, o.y - pos.y) < 380;
        if (o.role !== 'rival' && o.role !== 'rival_lt') return false;
        if (o.cornerId && G.turfCorners.some(tc => tc.id === o.cornerId && tc.conquered)) return false;
        const pv = P.inVehicle, disguised = !!pv && (VEHICLES[pv.specKey].isCivilian || pv.repainted);
        return (!disguised || o.role === 'rival_lt') && Ritmo.rival(o) && Math.hypot(o.x - pos.x, o.y - pos.y) < 320;
      },""",'threat'),
 ("            const tp = G.peds.find(o => ((o.role === 'police' && P.calenton >= 1 && !o.fctrl) || ((o.role === 'rival' || o.role === 'rival_lt') && !(o.cornerId && G.turfCorners.some(tc => tc.id === o.cornerId && tc.conquered)))) && Math.hypot(o.x - v.x, o.y - v.y) < 300);",
  "            const tp = G.peds.find(o => this.threat(o) && Math.hypot(o.x - v.x, o.y - v.y) < 300);",'ride'),
 ("            const n = G.peds.filter(o => (o.role === 'rival' || o.role === 'rival_lt' || (o.role === 'police' && P.calenton >= 1)) && !o.fctrl && Math.hypot(o.x - p.x, o.y - p.y) < 230).length;",
  "            const n = G.peds.filter(o => this.threat(o) && Math.hypot(o.x - p.x, o.y - p.y) < 230).length;",'dano')])
patch('js/05-game.js',[
 ("            const target = this.peds.find(o => (o.role === 'rival' || o.role === 'rival_lt' || o.role === 'police') && Math.hypot(o.x - p.x, o.y - p.y) < 310);",
  "            const target = this.peds.find(o => Banda.threat(o) && Math.hypot(o.x - p.x, o.y - p.y) < 310);",'escolta')])
print('OK banda')
