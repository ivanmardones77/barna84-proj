/* ===== RETOS AL VOLANTE: rivales de carrera, coches por encargo y mejoras de taller =====
   Usa la física de Conduccion (32). Las carreras viven en Calle (16-calle.js); aquí están los rivales. */
(function () {
  'use strict';
  const hyp = Math.hypot, zona = y => y < 1160 ? 1 : y < 1640 ? 2 : y < 2600 ? 3 : 4;
  const Carrera = {
    NOM: ['EL RATA', 'LA CHUNGA', 'EL PIRAÑA'], COCHE: ['seat1430', 'seat127', 'r5copa'],
    abierto(c) { return !window.Zonas || c.pts.every(p => Zonas.isOpen(zona(p[1]))); },
    parrilla(R, v) {     // el jugador y tres rivales, en dos filas detrás de la línea
      const G = Game, c = R.c; v.x = c.gx - 60; v.y = c.gy + 22; v.vx = v.vy = v.r = 0; v.angle = 0;
      G.vehicles.forEach(o => { if (o !== v && !o.isPoliceAI && Math.abs(o.x - c.gx + 80) < 260 && Math.abs(o.y - c.gy) < 46) o.gone = !o.owned && !o.isGolpe && !o.vargas; });
      R.riv = this.COCHE.map((k, n) => { const o = Golpe.mkVeh(k, c.gx - (n ? 170 : 60), c.gy + (n === 1 ? 22 : -22), 0, { isCivilTraffic: false, rival: true, nom: this.NOM[n], hasRadio: false }); o.cp = 1; o.hp = o.maxHp = 400; o.car = [-24, 24, 0][n]; o.man = [1.07, 1.0, 1.04][n]; G.vehicles.push(o); return o; });
    },
    prog(R, i, x, y) { const p = R.c.pts[Math.min(i, R.c.pts.length - 1)]; return i * 1e4 - hyp(p[0] - x, p[1] - y); },
    puesto(R) { const v = Game.player.inVehicle; if (!R.riv || !v) return 1; const yo = this.prog(R, R.i, v.x, v.y); return 1 + R.riv.filter(o => o.meta || this.prog(R, o.cp, o.x, o.y) > yo).length; },
    corre(R, v, dt) {
      if (!R.riv) return; const P = R.c.pts, yo = this.prog(R, R.i, v.x, v.y), top = Conduccion.ficha(v).top;
      R.riv.forEach(o => {
        const F = Conduccion.ficha(o); if (o.meta) { o.vx *= 0.96; o.vy *= 0.96; Conduccion.mover(o, dt, false); return; }
        const a = P[o.cp - 1], b = P[o.cp], s = P[o.cp + 1], d = hyp(b[0] - o.x, b[1] - o.y), dx = Math.sign(b[0] - a[0]), dy = Math.sign(b[1] - a[1]), esq = s && Math.abs((s[0] - b[0]) * dy) + Math.abs((s[1] - b[1]) * dx) > 5;
        const L = Math.max(0, d - 150), tx = b[0] - dx * L + -dy * o.car * (esq && d < 200 ? 0 : 1), ty = b[1] - dy * L + dx * o.car * (esq && d < 200 ? 0 : 1);
        const dif = this.prog(R, o.cp, o.x, o.y) - yo, goma = dif > 250 ? 0.93 : dif < -250 ? 1.07 : 1;     // goma elástica suave: ±7 % como mucho
        Conduccion.conducir(o, tx, ty, dt, { top: Math.min(1.12, top / F.top) * o.man * goma, prox: esq && d < 260 ? 200 : undefined });
        if (hyp(b[0] - o.x, b[1] - o.y) < (esq ? 74 : 100)) { o.cp++; if (o.cp >= P.length) { o.meta = true; Game.addPopup(o.x, o.y - 40, o.nom + ' LLEGA', '#fca5a5'); } }
        if (o.nAt > 2) { o.x = b[0] - dx * Math.min(d, 90); o.y = b[1] - dy * Math.min(d, 90); o.angle = Math.atan2(dy, dx); o.vx = o.vy = 0; o.nAt = 0; }
      });
    },
    fin(R) { (R.riv || []).forEach(o => { o.rival = false; o.vx = o.vy = 0; o.isCivilTraffic = true; o.despawnFar = true; o.curAiSpeed = 0; o.turnCd = o.honkCd = o.panicTimer = 0; o.hp = o.maxHp = VEHICLES[o.specKey].maxHp; }); R.riv = null; },
    nombres(ctx) { const R = Calle.race; if (!R || !R.riv) return; ctx.save(); ctx.font = 'bold 12px "Chakra Petch", sans-serif'; ctx.textAlign = 'center'; R.riv.forEach(o => { ctx.fillStyle = 'rgba(12,10,9,.7)'; ctx.fillRect(o.x - 34, o.y - 52, 68, 15); ctx.fillStyle = '#fca5a5'; ctx.fillText(o.nom, o.x, o.y - 40); }); ctx.restore(); }
  };

  /* Coches por encargo: el de los garajes del Besòs quiere tres modelos. Se cobra por la chapa que traigan. */
  const Pedidos = {
    MOD: ['seat600', 'seat127', 'r4l', 'c2cv', 'solara', 'taxi', 'familiar', 'avia', 'dyane6', 'r5copa', 'seat1430'], lista: null, hechos: 0, S: { x: 240, y: 850 }, av: 0,
    nueva() { const M = this.MOD.slice(); this.lista = [0, 1, 2].map(() => ({ k: M.splice((Math.random() * M.length) | 0, 1)[0], ok: false })); },
    paga(k) { return Math.round(VEHICLES[k].maxSpeed * 0.9 / 10) * 10; },
    quiere(v) { return v && !v.isPoliceAI && this.lista && this.lista.find(l => !l.ok && l.k === v.specKey); },
    update(dt) {
      const G = Game, P = G.player, v = P.inVehicle; if (!this.lista) this.nueva(); if (this.av > 0) this.av -= dt;
      const l = this.quiere(v); if (!l || (window.Encargos && Encargos.E && Encargos.E.act) || v.isGolpe || v.vargas || Calle.race) return;
      if (this.ult !== v) { this.ult = v; G.notify('🚗', `Este ${VEHICLES[v.specKey].name} lo pagan en los garajes del Besòs: ${this.paga(l.k)} PTA`, 'info'); }
      if (hyp(v.x - this.S.x, v.y - this.S.y) > 80 || hyp(v.vx, v.vy) > 40) return;
      if (P.calenton >= 1 && Conduccion.cerca()) { if (this.av <= 0) { this.av = 4; showToast('👮 Con la pasma encima no te abren. Despístalos'); } return; }
      const c = Math.max(0, v.hp / v.maxHp), lim = c >= 0.95, pta = Math.round(this.paga(l.k) * (0.35 + 0.65 * c) * (lim ? 1.4 : 1) / 5) * 5; l.ok = true; this.hechos++; this.ult = null;
      G.interact(true); v.gone = true; P.pelas += pta; G.stat('pedidos'); Fama.add(1, 'PEDIDO'); AudioEngine.playCash(); G.addPopup(P.x, P.y - 30, `+${pta} PTA${lim ? ' SIN UN RASGUÑO' : ''}`, '#86efac');
      if (this.lista.every(q => q.ok)) { P.pelas += 600; Fama.add(3, 'PEDIDO'); showToast('🚗 ¡Lista completa! +600 PTA. Ya hay otra lista en el panel de misiones'); this.nueva(); }
      G.updateHud();
    },
    fila(U) { if (!this.lista) this.nueva(); return U.row('🚗', 'COCHES POR ENCARGO', 'Roba estos modelos y llévalos a los garajes del Besòs sin que te vean. Cuanto mejor la chapa, más pagan; sin un rasguño, un 40 % más.<br>' + this.lista.map(l => `${l.ok ? '✅' : '⬜'} ${VEHICLES[l.k].name} · ${this.paga(l.k)} PTA`).join('<br>'), this.hechos ? `Entregados: ${this.hechos}` : ''); },
    dibuja(ctx) { const G = Game, s = this.S, q = Math.abs(s.x - G.camera.x) < 1200 && Math.abs(s.y - G.camera.y) < 800; if (!q || !this.quiere(G.player.inVehicle)) return; const p = Math.sin(G.tick * 5) * 4; ctx.save(); ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 4; ctx.setLineDash([12, 8]); ctx.beginPath(); ctx.ellipse(s.x, s.y, 62 + p, 40 + p * 0.6, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#86efac'; ctx.font = 'bold 13px "Chakra Petch", sans-serif'; ctx.textAlign = 'center'; ctx.fillText('ENTREGA AQUÍ', s.x, s.y + 5); ctx.restore(); },
    destino() { return this.quiere(Game.player.inVehicle) && !(window.Encargos && Encargos.E && Encargos.E.act) ? { x: this.S.x, y: this.S.y, color: '#4ade80' } : null; }
  };

  // Mejoras: motor, frenos y ruedas, dos niveles. Se notan en la ficha (Conduccion.ficha) y se guardan con el coche del garaje.
  const Mejoras = {
    T: { motor: 'Motor', frenos: 'Frenos', ruedas: 'Ruedas' }, C: [350, 800],
    html(c, id) { const m = c.mj || c.mej || {}; return `<div style="display:flex;gap:4px;margin:0 0 8px">${Object.keys(this.T).map(k => { const n = m[k] || 0; return `<button class="btn-84${n > 1 ? '' : ' btn-amber'}" style="flex:1;font-size:12px;padding:5px 4px" ${n > 1 ? 'disabled' : ''} onclick="Mejoras.pon('${id}','${k}')">${this.T[k]} ${'●'.repeat(n)}${'○'.repeat(2 - n)}<br>${n > 1 ? 'AL MÁXIMO' : this.C[n] + ' PTA'}</button>`; }).join('')}</div>`; },
    pon(id, k) {
      const P = Game.player, g = id[0] === 'g', c = g ? Garaje.cars[+id.slice(1)] : Taller.near(); if (!c) return closeModal(); const m = Object.assign({}, (g ? c.mj : c.mej) || {}), n = m[k] || 0; if (n > 1) return;
      if (P.pelas < this.C[n]) return showToast(`Te faltan ${this.C[n] - P.pelas} PTA`);
      P.pelas -= this.C[n]; m[k] = n + 1; if (g) c.mj = m; else c.mej = m; AudioEngine.playCash(); showToast(`🔧 ${this.T[k]} nivel ${n + 1}`); Game.updateHud(); Game.saveGame(true); (g ? Garaje : Taller).modal();
    }
  };
  Object.assign(window, { Carrera, Pedidos, Mejoras });

  const w = (o, k, fn) => { const f = o[k]; o[k] = function (...a) { return fn.call(this, f, ...a); }; };
  w(V5, 'update', function (o, dt) { o.call(this, dt); Pedidos.update(dt); });
  w(V5, 'renderGround', function (o, ctx) { o.call(this, ctx); Pedidos.dibuja(ctx); });
  w(V5, 'renderWorld', function (o, ctx) { o.call(this, ctx); Carrera.nombres(ctx); });
  w(Golpe, 'waypoint', function (o) { return o.call(this) || Pedidos.destino(); });
  w(Game, 'saveExtra', function (o) { const r = o.call(this) || {}; r.pedidos = { l: Pedidos.lista, n: Pedidos.hechos }; return r; });
  w(Game, 'loadExtra', function (o, e) { o.call(this, e); const p = e && e.pedidos; if (p && p.l && p.l.every(q => VEHICLES[q.k])) { Pedidos.lista = p.l; Pedidos.hechos = p.n || 0; } });
  w(Game, 'init', function (o, ...a) { Pedidos.lista = null; Pedidos.hechos = 0; return o.apply(this, a); });
})();
