import sys,os
R=sys.argv[1]
p=os.path.join(R,'js/05-game.js'); s=open(p,encoding='utf-8').read()
def rep(a,b,tag):
    global s; assert s.count(a)==1,(tag,s.count(a)); s=s.replace(a,b,1)
# Tráfico civil: nunca sale de la calzada. Al bloquearse o llegar a un borde elige otra calle posible (respetando
# los sentidos únicos) en vez de girar 90º a ciegas; si alguno ya estaba en la acera, vuelve a la calzada más cercana.
rep("      civilTurn(v) {","""      onRoadXY(x, y) {
        if (x < 0 || x >= WORLD_SIZE || y < 0 || y >= WORLD_H) return false;
        const c = Math.floor(x / TILE_SIZE), r = Math.floor(y / TILE_SIZE);
        return this.roadTileCols.includes(c) || this.roadTileRows.includes(r);
      },
      civilReroute(v) {
        const K = TILE_SIZE, ci = Math.floor(v.x / K), ri = Math.floor(v.y / K), opts = [];
        const ok = (ang) => { const goH = Math.abs(Math.cos(ang)) > 0.7, req = goH ? this.oneWayRows[ri] : this.oneWayCols[ci]; return req === undefined || Math.cos(ang - req) > 0; };
        [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach(a => {
          if (!ok(a)) return;
          const x = v.x + Math.cos(a) * 70, y = v.y + Math.sin(a) * 70;
          if (this.onRoadXY(x, y) && !this.collidesWorld(x, y, 20)) opts.push(a);
        });
        if (!opts.length) return null;
        const fwd = opts.filter(a => Math.cos(a - v.angle) > -0.5);      // mejor no dar media vuelta si hay otra salida
        const L = fwd.length ? fwd : opts;
        return L[(Math.random() * L.length) | 0];
      },
      civilTurn(v) {""",'helpers')
rep("            if (v.blockT > 6 && v.turnCd <= 0) { v.angle += (Math.random() > 0.5 ? 1 : -1) * Math.PI / 2; v.turnCd = 2; v.blockT = 0; }",
    "            if (v.blockT > 6 && v.turnCd <= 0) { const na = this.civilReroute(v); if (na !== null) v.angle = na; v.turnCd = 2; v.blockT = 0; }",'blocked')
rep("""            if (!this.collidesWorld(nx, ny, 20) && nx > 48 && nx < WORLD_SIZE - 48) {
              v.x = nx; v.y = ny;
              this.civilTurn(v);
            } else if (v.turnCd <= 0) {
              v.angle += Math.PI / 2;
              v.turnCd = 1.5;
            }""","""            const offRoad = !this.onRoadXY(v.x, v.y);
            if (offRoad) {          // se había subido a la acera: vuelve a la calzada más cercana
              const K = TILE_SIZE, nc = this.roadTileCols.reduce((b, c) => Math.abs(c * K + 48 - v.x) < Math.abs(b * K + 48 - v.x) ? c : b), nr = this.roadTileRows.reduce((b, r) => Math.abs(r * K + 48 - v.y) < Math.abs(b * K + 48 - v.y) ? r : b);
              v.angle = Math.abs(nc * K + 48 - v.x) < Math.abs(nr * K + 48 - v.y) ? (nc * K + 48 > v.x ? 0 : Math.PI) : (nr * K + 48 > v.y ? Math.PI / 2 : -Math.PI / 2);
            }
            if (!this.collidesWorld(nx, ny, 20) && nx > 48 && nx < WORLD_SIZE - 48 && (offRoad || (this.onRoadXY(nx, ny) && this.onRoadXY(nx + fwdX * 26, ny + fwdY * 26)))) {
              v.x = nx; v.y = ny;
              this.civilTurn(v);
            } else if (v.turnCd <= 0) {
              const na = this.civilReroute(v);
              v.angle = na !== null ? na : v.angle + Math.PI;
              v.turnCd = 1.5;
            }""",'move')
open(p,'w',encoding='utf-8').write(s); print('OK trafico')
