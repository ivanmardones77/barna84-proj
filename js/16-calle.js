    /* ===== CALLE: carreras ilegales, repartos en moto y retos del barrio =====
       - Carreras: 5 circuitos por las avenidas contra 3 rivales (Carrera, 33-retos-coche.js). Cuestan 100 PTA y dan premio según el puesto.
       - Repartos: con una moto, recoge un paquete en un local y llévalo a otro antes de que se acabe el tiempo.
       - Retos: objetivos de largo plazo (robar coches, derrapar, carreras...) con premio; se ven en el Álbum.
       Todo con un único botón en pantalla (o tecla G). Se guarda con la partida. */
    const Calle = {
      built: false, race: null, job: null, best: {}, done: {}, btn: null, hud: null, _chk: 0,
      CIRC: [
        { id: 'mina', name: 'SPRINT DE LA MINA', c0: 2, c1: 12, r0: 2, r1: 6, par: 20 },
        { id: 'besos', name: 'CIRCUITO DEL BESÒS', c0: 2, c1: 22, r0: 2, r1: 11, par: 36 },
        { id: 'paralelo', name: 'CIRCUITO DEL PARAL·LEL', c0: 7, c1: 17, r0: 11, r1: 21, par: 30 },
        { id: 'bellvitge', name: 'CIRCUITO DE BELLVITGE', c0: 7, c1: 22, r0: 21, r1: 26, par: 34 },
        { id: 'puerto', name: 'CIRCUITO DEL PUERTO', c0: 2, c1: 22, r0: 26, r1: 36, par: 42 }
      ],
      RETOS: [
        { id: 'coches5', t: '🚗 Roba 5 coches', k: 'coches', n: 5, pta: 250, fama: 2 },
        { id: 'coches25', t: '🚗 Roba 25 coches', k: 'coches', n: 25, pta: 1200, fama: 6 },
        { id: 'derrapes10', t: '💨 10 derrapes', k: 'derrapes', n: 10, pta: 200, fama: 1 },
        { id: 'derrapes50', t: '💨 50 derrapes', k: 'derrapes', n: 50, pta: 900, fama: 4 },
        { id: 'saltos10', t: '🚗 10 saltos con rampa', k: 'saltos', n: 10, pta: 400, fama: 2 },
        { id: 'pedidos6', t: '🚗 Entrega 6 coches por encargo', k: 'pedidos', n: 6, pta: 900, fama: 4 },
        { id: 'tirones5', t: '👜 5 tirones de bolso', k: 'tirones', n: 5, pta: 200, fama: 1 },
        { id: 'bajas20', t: '🥊 20 bajas', k: 'bajas', n: 20, pta: 400, fama: 3 },
        { id: 'puentes10', t: '🔌 10 puentes', k: 'puentes', n: 10, pta: 350, fama: 2 },
        { id: 'carreras1', t: '🏁 Termina una carrera', k: 'carreras', n: 1, pta: 150, fama: 1 },
        { id: 'oros1', t: '🥇 Oro en una carrera', k: 'oros', n: 1, pta: 500, fama: 3 },
        { id: 'oros5', t: '🥇 5 oros en carrera', k: 'oros', n: 5, pta: 2000, fama: 8 },
        { id: 'repartos5', t: '📦 5 repartos en moto', k: 'repartos', n: 5, pta: 300, fama: 1 },
        { id: 'repartos25', t: '📦 25 repartos en moto', k: 'repartos', n: 25, pta: 1500, fama: 5 }
      ],
      fmt(s) { s = Math.max(0, s); const m = Math.floor(s / 60), r = s - m * 60; return m + ':' + (r < 10 ? '0' : '') + r.toFixed(1); },
      wheels(v) { return !!v && !v.isPoliceAI; },
      build() {
        if (this.built) return; this.built = true;
        const T = TILE_SIZE, cx = c => c * T + T / 2;
        this.circ = this.CIRC.map(c => {
          const x0 = cx(c.c0), x1 = cx(c.c1), y0 = cx(c.r0), y1 = cx(c.r1), mx = Math.round((x0 + x1) / 2 / T) * T + T / 2;
          // sentido horario saliendo del centro del lado norte
          const pts = [[mx, y0], [(mx + x1) / 2, y0], [x1, y0], [x1, (y0 + y1) / 2], [x1, y1], [(mx + x1) / 2, y1], [mx, y1], [(mx + x0) / 2, y1], [x0, y1], [x0, (y0 + y1) / 2], [x0, y0], [(mx + x0) / 2, y0], [mx, y0]];
          let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
          return Object.assign({}, c, { pts, gx: mx, gy: y0, len, par: Math.round(len / 175) });
        });
        // botón único
        this.btn = document.createElement('button'); this.btn.className = 'btn-84 btn-amber';
        this.btn.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:176px;z-index:45;display:none;font-size:13px;padding:6px 14px';
        this.btn.onclick = () => this.press(); document.body.appendChild(this.btn);
        addEventListener('keydown', e => { if (e.code === 'KeyG' && !e.repeat && this.btn.style.display !== 'none') this.press(); });
      },
      nearGate() { const v = Game.player.inVehicle; if (!v) return null; return this.circ.find(c => Carrera.abierto(c) && Math.hypot(v.x - c.gx, v.y - c.gy) < 110) || null; },
      press() {
        const G = Game, P = G.player, v = P.inVehicle;
        if (this.race) { Carrera.fin(this.race); this.race = null; showToast('🏁 Abandonas la carrera'); return; }
        if (this.job) { this.job = null; showToast('📦 Dejas el reparto'); return; }
        if (!v || Golpe.ph || (typeof Interior !== 'undefined' && Interior.on)) return;
        const gate = this.nearGate();
        if (gate) {
          if (P.calenton >= 1) return showToast('🏁 Con la pasma detrás no te dejan correr');
          if (P.pelas < 100) return showToast('🏁 La inscripción son 100 PTA y no te llegan');
          P.pelas -= 100; G.updateHud && G.updateHud();
          this.race = { c: gate, i: 1, t: 0, cd: 3.2, started: false, hit: 0 }; Carrera.parrilla(this.race, v);
          showToast('🏁 ' + gate.name + ': ¡a la parrilla! Pasa por todos los puntos en orden');
          return;
        }
        if (G.isMoto(v)) { this.job = { ph: 0, t: 0, streak: 0 }; this.newJob(); }
      },
      newJob() {
        const G = Game, j = this.job, v = G.player.inVehicle; if (!v) { this.job = null; return; }
        const ds = G.buildings.filter(b => b.doorX !== null && b.doorX > 0 && b.doorX < WORLD_SIZE);
        const pick = (min, max, avoid) => { const l = ds.filter(b => { const d = Math.hypot(b.doorX - v.x, b.doorY - v.y); return d > min && d < max && b !== avoid; }); return l.length ? l[(Math.random() * l.length) | 0] : null; };
        const a = pick(350, 1100); if (!a) { this.job = null; showToast('📦 No hay encargos por aquí'); return; }
        const b = pick(900, 2200, a); const dest = b || pick(350, 3000, a); if (!dest) { this.job = null; return; }
        j.ph = 0; j.a = a; j.b = dest; j.t = 0; j.d1 = Math.hypot(a.doorX - v.x, a.doorY - v.y); j.d2 = Math.hypot(dest.doorX - a.doorX, dest.doorY - a.doorY);
        j.lim = 25 + j.d1 / 120 + j.d2 / 125;
        showToast('📦 Paquete en ' + a.name + ' (flecha amarilla)');
      },
      cancelAll(msg) { if (this.race) Carrera.fin(this.race); if (this.race && msg) showToast(msg); if (this.job && msg) showToast(msg); this.race = null; this.job = null; },
      update(dt) {
        const G = Game, P = G.player; if (!this.built) { if (!G.buildings || !G.buildings.length) return; this.build(); }
        const v = P.inVehicle, spd = v ? Math.hypot(v.vx, v.vy) : 0;
        // retos: se comprueban una vez por segundo
        this._chk -= dt; if (this._chk <= 0) { this._chk = 1; this.checkRetos(); }
        // botón
        let txt = null;
        if (this.race) txt = '❌ ABANDONAR CARRERA [G]';
        else if (this.job) txt = '📦 DEJAR EL REPARTO [G]';
        else if (v && !Golpe.ph && !(typeof Interior !== 'undefined' && Interior.on) && !(typeof Vivo !== 'undefined' && Vivo.job)) {
          const g = this.nearGate();
          if (g) txt = '🏁 CARRERA · 100 PTA [G]'; else if (G.isMoto(v)) txt = '📦 REPARTIR EN MOTO [G]';
        }
        const mo = document.getElementById('modalOverlay'); if (mo && mo.style.display !== 'none' && mo.style.display !== '') txt = null;
        if (this.btn) { const show = !!txt; if (show !== (this.btn.style.display !== 'none')) this.btn.style.display = show ? 'block' : 'none'; if (show && this.btn.textContent !== txt) this.btn.textContent = txt; }
        const R = this.race;
        if (R) {
          if (!v) return void this.cancelAll('🏁 Te bajas del coche: carrera anulada');
          if (P.calenton >= 2) return void this.cancelAll('🏁 La policía corta la carrera');
          if (R.cd > 0) { R.cd -= dt; if (R.cd <= 0) { R.started = true; AudioEngine.playOneShot(880, 'square', 0.35, 0.08, 880); G.addPopup(v.x, v.y - 40, '¡YA!', '#4ade80'); } else if (Math.ceil(R.cd) !== R.last) { R.last = Math.ceil(R.cd); AudioEngine.playOneShot(440, 'square', 0.15, 0.06, 440); } return; }
          R.t += dt; Carrera.corre(R, v, dt);
          if (R.t > R.c.par * 3) return void this.cancelAll('🏁 Te has quedado sin tiempo');
          const pt = R.c.pts[R.i];
          if (Math.hypot(v.x - pt[0], v.y - pt[1]) < 125) {
            AudioEngine.playOneShot(660 + R.i * 40, 'triangle', 0.12, 0.07, 990); R.i++; R.hit++;
            if (R.i >= R.c.pts.length) this.finishRace();
          }
          return;
        }
        const j = this.job;
        if (j) {
          if (!v || !G.isMoto(v)) return void this.cancelAll('📦 Sin moto no hay reparto');
          if (P.calenton >= 2) return void this.cancelAll('📦 La pasma te persigue: el cliente cancela');
          j.t += dt;
          const tgt = j.ph === 0 ? j.a : j.b;
          if (Math.hypot(v.x - tgt.doorX, v.y - (tgt.doorY + 50)) < 100 && spd < 70) {
            if (j.ph === 0) { j.ph = 1; j.t = 0; AudioEngine.playOneShot(520, 'triangle', 0.15, 0.07, 780); showToast('📦 Recogido. Llévalo a ' + j.b.name + ' (flecha verde)'); }
            else {
              const late = j.t > j.lim, base = 40 + Math.round(j.d2 * 0.08), bonus = late ? 0 : Math.round(base * 0.5), streakB = Math.round(base * j.streak * 0.1), tot = base + bonus + streakB;
              P.pelas += tot; G.stat('repartos'); G.addScore(40 + j.streak * 10, '📦 REPARTO', '#fbbf24'); if (!late) Fama.add(1, 'REPARTO');
              AudioEngine.playOneShot(740, 'triangle', 0.18, 0.08, 1100); G.addPopup(v.x, v.y - 36, `+${tot} PTA${late ? ' (tarde)' : ''}`, late ? '#fca5a5' : '#86efac');
              j.streak = late ? 0 : Math.min(8, j.streak + 1); this.newJob();
            }
          } else if (j.ph === 1 && j.t > j.lim * 1.8) { j.streak = 0; showToast('📦 El cliente se ha cansado de esperar'); this.newJob(); }
        }
      },
      finishRace() {
        const G = Game, P = G.player, R = this.race, c = R.c; this.race = null;
        const t = R.t, par = c.par; let tier = 0, pta = 0, nm = '🏁 Fuera del podio';
        const pos = Carrera.puesto(R); Carrera.fin(R); tier = Math.max(0, 4 - pos); pta = [0, 120, 250, 500][tier]; if (tier) nm = ['', '🥉 TERCERO', '🥈 SEGUNDO', '🥇 PRIMERO'][tier];
        P.pelas += pta; G.stat('carreras'); if (tier === 3) G.stat('oros');
        const prev = this.best[c.id], rec = prev === undefined || t < prev; if (rec) this.best[c.id] = Math.round(t * 10) / 10;
        if (tier) { Fama.add(tier, 'CARRERA'); G.addScore(100 * tier, '🏁 CARRERA', '#fbbf24'); }
        AudioEngine.playOneShot(tier ? 880 : 300, 'triangle', 0.4, 0.09, tier ? 1320 : 200);
        const v = P.inVehicle; if (v) G.addPopup(v.x, v.y - 44, nm, tier ? '#fde047' : '#fca5a5');
        showToast(`${nm} · ${this.fmt(t)}${rec ? ' · ¡RÉCORD!' : ''}${pta ? ' · +' + pta + ' PTA' : ' · pierdes la inscripción'}`);
        G.updateHud && G.updateHud();
      },
      checkRetos() {
        const G = Game, P = G.player; if (!G.stats) return;
        this.RETOS.forEach(r => {
          if (this.done[r.id] || (G.stats[r.k] || 0) < r.n) return;
          this.done[r.id] = 1; P.pelas += r.pta; Fama.add(r.fama, 'RETO');
          AudioEngine.playOneShot(660, 'triangle', 0.3, 0.08, 1320);
          showToast(`🏆 RETO CUMPLIDO: ${r.t.replace(/^\S+\s/, '')} · +${r.pta} PTA`); G.updateHud && G.updateHud();
        });
      },
      retosHtml() {
        const G = Game, rows = this.RETOS.map(r => {
          const v = Math.min(r.n, G.stats[r.k] || 0), ok = !!this.done[r.id];
          return `<div style="display:flex;justify-content:space-between;gap:8px;padding:3px 0;border-bottom:1px solid #292524;opacity:${ok ? 0.6 : 1}"><span>${ok ? '✅' : '⬜'} ${r.t}</span><span class="mono" style="color:${ok ? '#86efac' : '#fde68a'};white-space:nowrap">${ok ? 'HECHO' : v + '/' + r.n + ' · ' + r.pta + ' PTA'}</span></div>`;
        }).join('');
        const rec = this.circ ? this.circ.map(c => `<div style="display:flex;justify-content:space-between;font-size:12px"><span>🏁 ${c.name}</span><span class="mono">${this.best[c.id] !== undefined ? this.fmt(this.best[c.id]) : '—'}</span></div>`).join('') : '';
        return `<div style="margin:0 0 10px;padding:8px 10px;background:#1c1917;border:1px solid #57534e;border-radius:6px"><div style="font-weight:700;color:#fbbf24;margin-bottom:4px">🏆 RETOS DEL BARRIO</div><div style="font-size:12px">${rows}</div><div style="font-weight:700;color:#fbbf24;margin:8px 0 3px">🏁 MEJORES TIEMPOS</div>${rec}</div>`;
      },
      waypoint() {
        const R = this.race; if (R && R.started) { const p = R.c.pts[R.i]; return p ? { x: p[0], y: p[1], color: '#facc15' } : null; }
        const j = this.job; if (!j) return null; const b = j.ph === 0 ? j.a : j.b; return { x: b.doorX, y: b.doorY + 50, color: j.ph === 0 ? '#facc15' : '#4ade80' };
      },
      renderGround(ctx) {
        if (!this.built) return;
        const G = Game, cam = G.camera, vw = G.canvas.width / 2 / cam.zoom + 120, vh = G.canvas.height / 2 / cam.zoom + 120;
        this.circ.forEach(c => {
          if (!Carrera.abierto(c) || Math.abs(c.gx - cam.x) > vw || Math.abs(c.gy - cam.y) > vh) return;
          // línea de salida/meta: franja a cuadros a lo ancho de la calzada
          const x = c.gx - 46, y = c.gy - 10, s = 10;
          ctx.save(); ctx.globalAlpha = 0.92;
          for (let i = 0; i < 9; i++) for (let k = 0; k < 2; k++) { ctx.fillStyle = (i + k) % 2 ? '#111' : '#f5f5f4'; ctx.fillRect(x + i * s + 1, y + k * s, s, s); }
          ctx.globalAlpha = 1; ctx.fillStyle = '#facc15'; ctx.font = 'bold 12px Chakra Petch, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🏁 ' + c.name, c.gx, c.gy - 18);
          ctx.restore();
        });
        const R = this.race;
        if (R) {
          const tk = Math.floor(G.tick * 6) % 2;
          for (let k = 0; k < 2; k++) {
            const p = R.c.pts[R.i + k]; if (!p) break;
            ctx.save(); ctx.globalAlpha = k ? 0.35 : 0.95; ctx.strokeStyle = k ? '#fde68a' : (tk ? '#facc15' : '#fff7ae'); ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(p[0], p[1], 60, 0, 7); ctx.stroke();
            ctx.fillStyle = 'rgba(250,204,21,.18)'; ctx.fill(); ctx.restore();
          }
        }
        const j = this.job;
        if (j) {
          const b = j.ph === 0 ? j.a : j.b, px = b.doorX, py = b.doorY + 50; ctx.save(); ctx.strokeStyle = j.ph === 0 ? '#facc15' : '#4ade80'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.arc(px, py, 56 + Math.sin(G.tick * 6) * 4, 0, 7); ctx.stroke(); ctx.setLineDash([]);
          ctx.font = '26px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('📦', px, py - 4 + Math.sin(G.tick * 5) * 3); ctx.restore();
        }
      },
      renderScreen(ctx, w, h) {
        const R = this.race, j = this.job; if (!R && !j) return;
        ctx.save(); ctx.textAlign = 'center'; ctx.shadowColor = '#000'; ctx.shadowBlur = 6;
        const top = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--hudB')) || 130;
        if (R) {
          if (R.cd > 0) { ctx.font = 'bold 64px Chakra Petch, sans-serif'; ctx.fillStyle = R.cd > 0.2 ? '#fde047' : '#4ade80'; ctx.fillText(R.cd > 0.2 ? Math.ceil(R.cd) : '¡YA!', w / 2, h * 0.38); }
          ctx.font = 'bold 15px Share Tech Mono, monospace'; ctx.fillStyle = Carrera.puesto(R) === 1 ? '#86efac' : '#fde68a';
          ctx.fillText(`🏁 ${this.fmt(R.t)} · PUNTO ${Math.min(R.i, R.c.pts.length - 1)}/${R.c.pts.length - 1} · ${Carrera.puesto(R)}º DE ${R.riv ? R.riv.length + 1 : 1}`, w / 2, top + 58);
        } else if (j) {
          const left = j.ph === 0 ? null : Math.max(0, j.lim - j.t);
          ctx.font = 'bold 15px Share Tech Mono, monospace'; ctx.fillStyle = left !== null && left < 10 ? '#fca5a5' : '#fde68a';
          ctx.fillText(j.ph === 0 ? '📦 RECOGE EL PAQUETE' : `📦 ENTREGA EN ${this.fmt(left)}${j.streak ? ' · RACHA ×' + j.streak : ''}`, w / 2, top + 58);
        }
        ctx.restore();
      },
      save() { return { best: this.best, done: this.done }; },
      load(d) { if (d) { this.best = d.best || {}; this.done = d.done || {}; } }
    };
    (() => {
      const w = (obj, k, fn) => { const o = obj[k]; obj[k] = function (...a) { return fn.call(this, o, ...a); }; };
      w(V5, 'update', function (o, dt) { o.call(this, dt); Calle.update(dt); });
      w(V5, 'renderGround', function (o, ctx) { o.call(this, ctx); Calle.renderGround(ctx); });
      w(V5, 'renderScreen', function (o, ctx, w2, h, sx, sy) { o.call(this, ctx, w2, h, sx, sy); Calle.renderScreen(ctx, w2, h); });
      w(Golpe, 'waypoint', function (o) { return o.call(this) || Calle.waypoint(); });
      w(V5, 'onBusted', function (o) { if (Calle.race) Carrera.fin(Calle.race); Calle.race = null; Calle.job = null; return o.call(this); });
      w(Game, 'saveExtra', function (o) { const r = o.call(this) || {}; r.calle = Calle.save(); return r; });
      w(Game, 'loadExtra', function (o, e) { o.call(this, e); if (e && e.calle) Calle.load(e.calle); });
      w(V6, 'openAlbum', function (o) { o.call(this); const b = document.getElementById('modalBody'); if (b) b.insertAdjacentHTML('afterbegin', Calle.retosHtml()); });
    })();
