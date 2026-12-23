    const V6I_SRC = {"rubio": "assets/v6/rubio.webp", "toni": "assets/v6/toni.webp", "mudo": "assets/v6/mudo.webp", "soplon": "assets/v6/soplon.webp", "cazador": "assets/v6/cazador.webp", "vigilante": "assets/v6/vigilante.webp", "rival": "assets/v6/rival.webp", "r_rubio": "assets/v6/r_rubio.webp", "r_toni": "assets/v6/r_toni.webp", "r_mudo": "assets/v6/r_mudo.webp", "r_soplon": "assets/v6/r_soplon.webp", "heli": "assets/v6/heli.webp", "vargas": "assets/v6/vargas.webp", "patrulla": "assets/v6/patrulla.webp", "rotor": "assets/v6/rotor.webp", "joyeria": "assets/v6/joyeria.webp", "papel": "assets/v6/papel.webp", "album": "assets/v6/album.webp", "cromo": "assets/v6/cromo.webp", "star1": "assets/v6/star1.webp", "star0": "assets/v6/star0.webp", "mg_joy": "assets/v6/mg_joy.webp", "mg_furgon": "assets/v6/mg_furgon.webp", "banner": "assets/v6/banner.webp", "metro": "assets/v6/metro.webp"};
    /* ===================== V6: BANDA, GUERRA DE BARRIOS, FAMA, CROMOS Y SAGA ===================== */
    const V6I = { ok(k) { const i = this[k]; return !!(i && i.complete && i.naturalWidth); } };
    lazyImages(V6I, V6I_SRC);
    V6I.vargas.lw = 64; V6I.vargas.lh = 30; V6I.patrulla.lw = 66; V6I.patrulla.lh = 42;
    const v6bill = (ctx, key, x, y, flip, bob, hh = 38, o) => {
      if ((key === 'rubio' || key === 'toni' || key === 'mudo' || key === 'soplon' || key === 'cazador' || key === 'vigilante' || key === 'rival') && CharArt.drawStory(ctx, key, x, y, o, !!bob)) return;
      const im = V6I[key], ww = hh * im.naturalWidth / im.naturalHeight;
      ctx.save(); ctx.translate(x, y + (bob || 0)); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(0, hh * 0.36, ww * 0.34, 3.5, 0, 0, 7); ctx.fill();
      if (flip) ctx.scale(-1, 1); ctx.drawImage(im, -ww / 2, -hh * 0.64, ww, hh); ctx.restore();
    };
    const v6img = (k, w, extra) => V6I_SRC[k] ? `<img src="${V6I_SRC[k]}" style="width:${w}px;${extra || ''}">` : '';
    const v6spot = (x0, y0, rad = 34) => {
      const G = Game;
      for (let r = 0; r < 520; r += 36) for (let a = 0; a < 6.28; a += 0.45) {
        const x = x0 + Math.cos(a) * r, y = y0 + Math.sin(a) * r, ci = Math.floor(x / TILE_SIZE), ri = Math.floor(y / TILE_SIZE);
        if (x > 80 && x < WORLD_SIZE - 80 && y > 80 && y < WORLD_SIZE - 80 && !G.collidesWorld(x, y, rad) && !G.roadTileCols.includes(ci) && !G.roadTileRows.includes(ri)) return { x, y };
      }
      return { x: x0, y: y0 };
    };
    const v6npc = (ctx, o, tex, name, col, icon, bb) => {
      const pp = v5pos(); o.angle = Math.atan2(pp.y - o.y, pp.x - o.x);
      if (bb && V6I.ok(bb)) v6bill(ctx, bb, o.x, o.y, pp.x < o.x, 0, 40, o); else if (tex) drawPerson(ctx, tex, o, false);
      ctx.font = 'bold 11px "Share Tech Mono", monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#000'; ctx.fillText(name, o.x + 1, o.y - 27); ctx.fillStyle = col; ctx.fillText(name, o.x, o.y - 28);
      if (icon) { ctx.font = '17px sans-serif'; ctx.fillText(icon, o.x, o.y - 42 + Math.sin(Game.tick * 3 + o.x) * 3); }
    };
    const v6ring = (ctx, x, y, col, on) => {
      const pu = 0.5 + 0.5 * Math.sin(Game.tick * 4 + x);
      ctx.fillStyle = on ? col.replace('1)', `${0.16 + 0.18 * pu})`) : 'rgba(120,113,108,0.22)'; ctx.beginPath(); ctx.arc(x, y, 28 + pu * 4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = on ? col : '#78716c'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]); ctx.lineDashOffset = -Game.tick * 14; ctx.stroke(); ctx.setLineDash([]);
    };

    /* ---------- FAMA ---------- */
    const Fama = {
      v: 0, acc: 0, T: [15, 35, 55, 75, 95], ctrl: null, ctrlT: 260, hunter: null, huntT: 320, names: ['DESCONOCIDO', 'CONOCIDO EN EL BARRIO', 'FICHADO', 'CON PRECIO A TU CABEZA', 'ENEMIGO PÚBLICO', 'LEYENDA'],
      stars() { return this.T.filter(t => this.v >= t).length; },
      add(n, why) {
        const s0 = this.stars(); this.v = v5clamp(this.v + n, 0, 100); const s1 = this.stars();
        if (n >= 2 && why) Game.addPopup(v5pos().x, v5pos().y - 52, `FAMA +${Math.round(n)} · ${why}`, '#f0abfc');
        if (s1 > s0) {
          const msg = ['', 'Ya te conocen en el barrio: los vecinos te saludan y el Rubio se fía de ti', 'Estás fichado: la policía monta controles en tu zona', 'Han puesto precio a tu cabeza: vendrán cazarrecompensas', 'Enemigo público: el helicóptero sale antes y la pasma no te suelta', 'Eres una LEYENDA del extrarradio'][s1];
          Game.notify('⭐', `FAMA ${'★'.repeat(s1)}${'☆'.repeat(5 - s1)} · ${msg}`, 'warn'); AudioEngine.playOneShot(660, 'triangle', 0.3, 0.07, 990);
        }
        this.sync();
      },
      sync() {
        let el = document.getElementById('famaHud');
        if (!el) { const h = document.getElementById('styleHud'); if (!h) return; el = document.createElement('div'); el.id = 'famaHud'; el.style.cssText = 'font-size:12px;color:#f0abfc;font-weight:700;letter-spacing:1px'; h.appendChild(el); }
        const s = this.stars(), key = s + '|' + Math.floor(this.v) + '|' + V6I.ok('star1'); if (el._k === key) return; el._k = key; if (this.v < 1) { el.textContent = ''; return; } el.innerHTML = 'FAMA ' + (V6I.ok('star1') ? v6img('star1', 14, 'vertical-align:-2px').repeat(s) + v6img('star0', 14, 'vertical-align:-2px;opacity:.75').repeat(5 - s) : '★'.repeat(s) + '☆'.repeat(5 - s)) + ' ' + Math.floor(this.v);
      },
      spawnHunter(name, hp) {
        const G = Game, P = v5pos(), sp = G.roadSpawnPoint(P.x, P.y, 380, 560); if (!sp) return null;
        const h = { id: 'hunter_' + Date.now(), role: 'rival', charRole: 'rival', hunter: true, hname: name, x: sp.x, y: sp.y, angle: 0, walkPhase: 0, hp, maxHp: hp, free: true, moveTimer: 0, shootCd: 1.2, strafeDir: 1 };
        G.peds.push(h); this.hunter = h;
        G.notify('🎯', `CAZARRECOMPENSAS: ${name} viene a por ti. Hay ${v5fmt(500 + this.v * 10)} PTA por tu cabeza`, 'warn'); G.triggerPoliceRadio(`AVISO: ${name} ha sido visto armado en la zona. No intervenir.`);
        return h;
      },
      update(dt) {
        const G = Game, P = G.player, pos = v5pos(), inCity = pos.x > 0 && pos.x < WORLD_SIZE;
        if (this.acc >= 400) { this.add(Math.floor(this.acc / 400), ''); this.acc %= 400; }
        if (this.v >= 75 && P.calenton > 0) P.calenton = Math.min(5, P.calenton + dt * 0.014);
        // controles policiales (fama 2★)
        if (this.ctrl) {
          const c = this.ctrl; c.t -= dt;
          if (!c.done && Math.hypot(pos.x - c.x, pos.y - c.y) < 130) {
            c.done = true; const v = P.inVehicle, hot = (v && !v.owned) || this.v >= 55;
            if (hot && Math.random() < 0.75) { G.addCalenton(1.2); showToast(v && !v.owned ? '🚔 ¡CONTROL! El coche no es tuyo: te dan el alto' : '🚔 ¡CONTROL! Te han reconocido por los papeles'); }
            else { showToast('🚔 Control policial: documentación en regla, circule'); G.addScore(60, 'SANGRE FRÍA', '#93c5fd'); }
          }
          if (c.t <= 0 || P.calenton >= 1) { if (P.calenton < 1) { G.vehicles.forEach(v => { if (v.fctrl) v.gone = true; }); G.peds = G.peds.filter(p => !p.fctrl); } else { G.vehicles.forEach(v => { if (v.fctrl) { v.isPoliceAI = true; v.sirenOn = true; v.fctrl = false; v.sprite = VEHICLES.zeta.sprite; } }); G.peds.forEach(p => { if (p.fctrl) { p.fctrl = false; p.pin = null; } }); } this.ctrl = null; this.ctrlT = 300 + Math.random() * 160; }
        } else if (this.v >= 35 && inCity && P.calenton < 1 && Golpe.ph === 0 && !Saga.busy()) {
          this.ctrlT -= dt;
          if (this.ctrlT <= 0) {
            const sp = G.roadSpawnPoint(pos.x, pos.y, 430, 640);
            if (sp) {
              const car = Golpe.mkVeh('zeta', sp.x, sp.y, sp.angle + Math.PI / 2, { isCivilTraffic: false, fctrl: true, sirenOn: true, sprite: V6I.ok('patrulla') ? 'patrulla_ctrl' : VEHICLES.zeta.sprite });
              G.vehicles.push(car);
              for (let k = 0; k < 2; k++) G.peds.push({ id: 'ctrl_' + Date.now() + k, role: 'police', charRole: 'police', fctrl: true, pin: { x: sp.x + (k ? 34 : -34), y: sp.y + (k ? 30 : -30) }, x: sp.x + (k ? 34 : -34), y: sp.y + (k ? 30 : -30), angle: 0, walkPhase: 0, hp: 80, maxHp: 80, free: true, moveTimer: 99, shootCd: 1, strafeDir: k ? -1 : 1, aiState: 'combat' });
              this.ctrl = { x: sp.x, y: sp.y, t: 55, done: false };
              G.notify('🚔', `Control policial en ${G.getDistrictAt(sp.x, sp.y).name}. Pasa tranquilo… o da un rodeo`, 'warn');
            } else this.ctrlT = 20;
          }
        }
        // cazarrecompensas (fama 3★)
        if (this.hunter) {
          const h = this.hunter;
          if (!G.peds.includes(h)) {
            if (h.hp <= 0) { const rw = 500 + Math.round(this.v) * 10; P.pelas += rw; G.addScore(350, 'CAZADOR CAZADO', '#f0abfc'); this.add(5, 'cazador cazado'); G.stat('cazadores'); showToast(`🎯 ${h.hname} ha caído. Le quitas ${v5fmt(rw)} PTA de encima`); Saga.onHunter(h); }
            this.hunter = null; this.huntT = 340 + Math.random() * 200;
          } else {
            const d = Math.hypot(pos.x - h.x, pos.y - h.y);
            if (d > 290) { const a = Math.atan2(pos.y - h.y, pos.x - h.x), sp = d > 700 ? 260 : 128, nx = h.x + Math.cos(a) * sp * dt, ny = h.y + Math.sin(a) * sp * dt; h.angle = a; h.walkPhase += dt * 7; if (!G.collidesWorld(nx, h.y, 10)) h.x = nx; if (!G.collidesWorld(h.x, ny, 10)) h.y = ny; }
          }
        } else if (this.v >= 55 && inCity && Golpe.ph === 0 && !Saga.busy() && !MG.active) {
          this.huntT -= dt;
          if (this.huntT <= 0) { if (!this.spawnHunter(['EL MALAGUEÑO', 'EL PORTUGUÉS', 'MANOLO «EL FRÍO»', 'EL SACRISTÁN'][(Math.random() * 4) | 0], 170)) this.huntT = 15; }
        }
      },
      renderWorld(ctx) {
        const G = Game, h = this.hunter;
        if (h && h.hp > 0) { ctx.font = 'bold 11px "Share Tech Mono", monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#000'; ctx.fillText('🎯 ' + h.hname, h.x + 1, h.y - 29); ctx.fillStyle = '#f0abfc'; ctx.fillText('🎯 ' + h.hname, h.x, h.y - 30); ctx.fillStyle = '#3f3f46'; ctx.fillRect(h.x - 18, h.y - 26, 36, 4); ctx.fillStyle = '#e879f9'; ctx.fillRect(h.x - 18, h.y - 26, 36 * v5clamp(h.hp / h.maxHp, 0, 1), 4); }
        if (this.ctrl) { const c = this.ctrl, pu = 0.5 + 0.5 * Math.sin(G.tick * 5); ctx.strokeStyle = `rgba(96,165,250,${0.4 + 0.4 * pu})`; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.arc(c.x, c.y, 130, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.font = 'bold 12px "Chakra Petch", sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#93c5fd'; ctx.fillText('🚔 CONTROL', c.x, c.y - 52); }
      }
    };

    /* ---------- LA BANDA ---------- */
    const Banda = {
      DEF: {
        rubio: { name: 'EL RUBIO', rol: 'Pistolero', fee: 600, fama: 0, hp: 130, cd: 0.7, dmg: 24, tex: 'char_quinqui_1', at: [1100, 548], desc: 'Dispara rápido y bien. Te cubre a pie y por la ventanilla del coche.' },
        toni: { name: 'LA TOÑI', rol: 'Conductora y mecánica', fee: 900, fama: 15, hp: 110, cd: 1.3, dmg: 16, tex: 'char_quinqui_2', at: [1930, 640], desc: 'Con ella a bordo el coche se va reparando solo y la pasma te pierde antes.' },
        mudo: { name: 'EL MUDO', rol: 'Forzudo', fee: 1200, fama: 35, hp: 240, cd: 1.0, dmg: 34, tex: 'char_quinqui_3', at: [720, 1380], desc: 'Aguanta lo que le echen. +25% de botín en los golpes y embiste más fuerte.' }
      },
      m: {}, spots: null, aboard: false,
      has(id) { const c = this.m[id]; return !!(c && c.down <= 0); },
      count() { return Object.keys(this.m).length; },
      active() { return Object.keys(this.m).filter(id => this.m[id].down <= 0); },
      ped(id) { return Game.peds.find(p => p.crew === id); },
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
      },
      spawn(id, near) {
        const G = Game, d = this.DEF[id], P = near || G.player, c = this.m[id];
        if (this.ped(id)) return;
        G.peds.push({ id: 'crew_' + id, crew: id, role: 'bodyguard', charRole: 'quinqui', x: P.x + (Math.random() * 60 - 30), y: P.y + 30 + Math.random() * 20, angle: 0, walkPhase: 0, hp: 9999, maxHp: 9999, moveTimer: 0, shootCd: 0, cdBase: d.cd });
        if (c.hp <= 0) c.hp = d.hp;
      },
      offer(id) {
        const G = Game, d = this.DEF[id], ok = Fama.v >= d.fama;
        openModal(`🤝 ${d.name} · ${d.rol}`, `<div style="display:flex;gap:10px;align-items:center;margin-bottom:8px">${v6img('r_' + id, 92, 'height:92px;border-radius:8px;border:2px solid #166534;flex:none')}<p style="margin:0">${d.desc}</p></div><p style="margin:0;font-size:12px;color:#a8a29e">Entrada: <b>${v5fmt(d.fee)} PTA</b> · se lleva un 8% de cada golpe.<br>${ok ? '✅ Se fía de ti.' : `❌ "No te conoce ni Dios". Necesitas <b>FAMA ${d.fama}</b> (tienes ${Math.floor(Fama.v)}).`}</p>`,
          `${ok ? `<button class="btn-84 btn-green" onclick="Banda.hire('${id}')">🤝 FICHAR (${v5fmt(d.fee)} PTA)</button> ` : ''}<button class="btn-84 btn-blue" onclick="closeModal()">Luego</button>`);
      },
      hire(id) {
        try { Game.camKick = 0.12; } catch (e) {}
        const G = Game, d = this.DEF[id];
        if (G.player.pelas < d.fee) { showToast(`💸 Te faltan ${v5fmt(d.fee - G.player.pelas)} PTA`); return; }
        G.player.pelas -= d.fee; this.m[id] = { hp: d.hp, down: 0 }; closeModal(); AudioEngine.playCash();
        this.spawn(id, this.spots[id]); G.stat('fichajes'); Fama.add(3, 'banda');
        showToast(`🤝 ${d.name} se une a la banda`); G.updateHud();
      },
      fire(id) { delete this.m[id]; Game.peds = Game.peds.filter(p => p.crew !== id); showToast(`👋 ${this.DEF[id].name} deja la banda`); V6.openAlbum(); },
      context() {
        const P = Game.player; if (!this.spots) return null;
        for (const id in this.DEF) { if (this.m[id]) continue; const s = this.spots[id]; if (Math.hypot(P.x - s.x, P.y - s.y) < 60) return { type: 'v5', icon: '🤝', label: 'FICHAR', border: '#4ade80', bg: 'rgba(20,83,45,0.92)', run: () => this.offer(id) }; }
        return null;
      },
      hurt(id, n) {
        const c = this.m[id], G = Game; if (!c || c.down > 0) return;
        c.hp -= n;
        if (c.hp <= 0) { c.down = 100; const p = this.ped(id); if (p) { G.spawnBlood(p.x, p.y); G.addPopup(p.x, p.y - 26, `${this.DEF[id].name} HERIDO`, '#f87171'); } G.peds = G.peds.filter(q => q.crew !== id); G.notify('🚑', `${this.DEF[id].name} ha caído herido. Volverá cuando se recupere`, 'warn'); }
      },
      update(dt) {
        const G = Game, P = G.player, pos = v5pos();
        if (!this.spots) { this.spots = {}; for (const id in this.DEF) { const s = v6spot(this.DEF[id].at[0], this.DEF[id].at[1]); this.spots[id] = { x: s.x, y: s.y, angle: 0 }; } }
        const v = P.inVehicle, seats = v ? (G.isMoto(v) ? 1 : 3) : 0;
        for (const id in this.m) {
          const c = this.m[id], d = this.DEF[id];
          if (c.down > 0) { c.down -= dt; if (c.down <= 0) { c.hp = d.hp; showToast(`💪 ${d.name} vuelve a la banda`); } continue; }
          c.hp = Math.min(d.hp, c.hp + dt * 1.2);
          c.cd = (c.cd || 0) - dt;
        }
        const act = this.active();
        if (v) {
          // a bordo: desaparecen de la calle y disparan desde el coche
          if (!this.aboard) { this.aboard = true; }
          const ride = act.slice(0, seats), walk = act.slice(seats);
          G.peds = G.peds.filter(p => !(p.crew && ride.includes(p.crew)));
          walk.forEach(id => { if (!this.ped(id)) this.spawn(id, pos); });
          ride.forEach((id, i) => {
            const c = this.m[id], d = this.DEF[id];
            if (c.cd > 0) return;
            const tp = G.peds.find(o => this.threat(o) && Math.hypot(o.x - v.x, o.y - v.y) < 300);
            const tv = tp ? null : G.vehicles.find(o => (o.isPoliceAI || (o.isGolpe && Golpe.ph === 1) || o.vargas) && Math.hypot(o.x - v.x, o.y - v.y) < 280);
            const t = tp || tv; if (!t) return;
            c.cd = d.cd * 1.15; const a = Math.atan2(t.y - v.y, t.x - v.x);
            G.bullets.push({ x: v.x, y: v.y, vx: Math.cos(a) * 560, vy: Math.sin(a) * 560, life: Math.min(0.5, Math.hypot(t.x - v.x, t.y - v.y) / 560), fromPlayer: true, damage: tp ? d.dmg : 0 });
            if (tv) { tv.hp -= d.dmg * 0.4; G.spawnSparks(tv.x, tv.y, 3, a + Math.PI, 1.2); }
            AudioEngine.playOneShot(190, 'square', 0.06, 0.05, 70);
          });
          if (ride.includes('toni')) { v.hp = Math.min(v.maxHp, v.hp + dt * 4.5); if (P.calenton > 0 && !G.vehicles.some(o => o.isPoliceAI && Math.hypot(o.x - v.x, o.y - v.y) < 520)) P.calenton = Math.max(0, P.calenton - dt * 0.03); }
        } else {
          if (this.aboard) { this.aboard = false; }
          const cps = G.peds.filter(p => p.crew); for (let i = 0; i < cps.length; i++) for (let j = i + 1; j < cps.length; j++) { const a = cps[i], b = cps[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d < 26) { const k = (26 - d) / 2, ux = d > 0.1 ? dx / d : Math.cos(i * 2.1 + j), uy = d > 0.1 ? dy / d : Math.sin(i * 2.1 + j); a.x -= ux * k; a.y -= uy * k; b.x += ux * k; b.y += uy * k; } }
          act.forEach(id => { const p = this.ped(id); if (!p) this.spawn(id, pos); else { if (Math.hypot(p.x - pos.x, p.y - pos.y) > 620) { p.x = pos.x - 40 + Math.random() * 80; p.y = pos.y + 40; } p.shootCd = Math.min(p.shootCd, 9); } });
        }
        // los enemigos también les dan a ellos
        this.dmgT = (this.dmgT || 0) - dt;
        if (this.dmgT <= 0) {
          this.dmgT = 1;
          act.forEach(id => {
            const p = this.ped(id) || (v ? v : null); if (!p) return;
            const n = G.peds.filter(o => this.threat(o) && Math.hypot(o.x - p.x, o.y - p.y) < 230).length;
            if (n && Math.random() < Math.min(0.55, n * 0.14)) this.hurt(id, (v ? 4 : 8) + Math.random() * 6);
          });
        }
        // cadencia propia de cada uno
        G.peds.forEach(p => { if (!p.crew) return; if (p.shootCd > (p._lc || 0) + 0.3) p.shootCd = this.DEF[p.crew].cd; p._lc = p.shootCd; });
      },
      renderWorld(ctx) {
        const G = Game; if (!this.spots) return;
        for (const id in this.DEF) {
          const d = this.DEF[id], s = this.spots[id];
          if (!this.m[id]) { const ok = Fama.v >= d.fama; v6ring(ctx, s.x, s.y, 'rgba(74,222,128,1)', ok); v6npc(ctx, s, SpriteAtlas.tex[d.tex] || SpriteAtlas.tex.char_quinqui_0, d.name, ok ? '#4ade80' : '#a8a29e', ok ? '🤝' : '🔒', id); }
          else { const p = this.ped(id), c = this.m[id]; if (p) { ctx.font = 'bold 10px "Share Tech Mono", monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#000'; ctx.fillText(d.name, p.x + 1, p.y - 23); ctx.fillStyle = '#86efac'; ctx.fillText(d.name, p.x, p.y - 24); ctx.fillStyle = '#3f3f46'; ctx.fillRect(p.x - 14, p.y - 21, 28, 3); ctx.fillStyle = c.hp / d.hp > 0.4 ? '#4ade80' : '#f87171'; ctx.fillRect(p.x - 14, p.y - 21, 28 * v5clamp(c.hp / d.hp, 0, 1), 3); } }
        }
      },
      hud(ctx, w, h) {
        const ids = Object.keys(this.m); if (!ids.length) return;
        const x0 = w - 132, y0 = 236; ctx.save(); ctx.font = 'bold 11px "Share Tech Mono", monospace'; ctx.textAlign = 'left';
        ids.forEach((id, i) => {
          const d = this.DEF[id], c = this.m[id], y = y0 + i * 24, down = c.down > 0;
          ctx.fillStyle = 'rgba(12,10,9,0.7)'; ctx.fillRect(x0, y, 118, 20); ctx.fillStyle = down ? '#78716c' : '#86efac'; ctx.fillText((down ? '🚑 ' : (this.aboard && Game.player.inVehicle ? '🚗 ' : '🤝 ')) + d.name, x0 + 5, y + 10);
          ctx.fillStyle = '#292524'; ctx.fillRect(x0 + 5, y + 14, 108, 3); ctx.fillStyle = down ? '#f59e0b' : '#4ade80'; ctx.fillRect(x0 + 5, y + 14, 108 * (down ? 1 - c.down / 100 : v5clamp(c.hp / d.hp, 0, 1)), 3);
        });
        ctx.restore();
      }
    };

    /* ---------- GUERRA DE BARRIOS ---------- */
    const Guerra = {
      atk: null, atkT: 320, incT: 0, repT: 600, defended: 0, lost: 0,
      conq() { return Game.turfCorners.filter(c => c.conquered); },
      start(corner) {
        const G = Game, tc = corner || (() => { const c = this.conq(); return c[(Math.random() * c.length) | 0]; })(); if (!tc) return false;
        const ids = [];
        for (let k = 0; k < 4; k++) { const a = k * 1.571, id = 'war_' + Date.now() + '_' + k; ids.push(id); G.peds.push({ id, role: 'rival', charRole: 'rival', war: tc.id, x: tc.x + Math.cos(a) * 60, y: tc.y + Math.sin(a) * 60, pin: { x: tc.x + Math.cos(a) * 60, y: tc.y + Math.sin(a) * 60 }, angle: a, walkPhase: 0, hp: k === 0 ? 140 : 85, maxHp: k === 0 ? 140 : 85, free: true, moveTimer: 99, shootCd: 1 + k * 0.2, strafeDir: k % 2 ? 1 : -1 }); }
        this.atk = { tc, prog: 0, n0: 4 };
        G.notify('⚔️', `¡LOS DE BELLVITGE ATACAN ${tc.name}! Ve a defenderla antes de que la repinten`, 'warn'); G.triggerPoliceRadio(`CENTRAL: reyerta entre bandas en ${tc.name}. Unidades, manténganse al margen.`);
        AudioEngine.playOneShot(330, 'sawtooth', 0.4, 0.08, 220);
        return true;
      },
      left() { return this.atk ? Game.peds.filter(p => p.war === this.atk.tc.id && p.hp > 0).length : 0; },
      waypoint() { return this.atk ? { x: this.atk.tc.x, y: this.atk.tc.y, color: '#f87171' } : null; },
      update(dt) {
        const G = Game, P = G.player, pos = v5pos(), cq = this.conq();
        // recaudación del barrio
        if (cq.length) {
          this.incT += dt;
          if (this.incT >= 150) { this.incT = 0; const all = cq.length === G.turfCorners.length, n = (cq.length * 220 + (all ? 340 : 0)) * (Saga.ending === 'rey' ? 2 : 1); P.pelas += n; AudioEngine.playCash(); G.notify('💵', `RECAUDACIÓN DEL BARRIO: +${v5fmt(n)} PTA (${cq.length}/${G.turfCorners.length} esquinas${all ? ', Bellvitge es tuyo' : ''})`, 'info'); G.stat('recaudado', n); }
        }
        if (this.atk) {
          const a = this.atk, left = this.left(), near = Math.hypot(pos.x - a.tc.x, pos.y - a.tc.y) < 330;
          if (left === 0) {
            this.atk = null; this.atkT = 480 + Math.random() * 240; this.defended++; G.stat('defensas');
            P.pelas += 400; G.addScore(500, 'ESQUINA DEFENDIDA', '#4ade80'); Fama.add(4, 'esquina defendida'); AudioEngine.playCash(); showToast(`🏴 ${a.tc.name} defendida. Los de Bellvitge se retiran (+400 PTA)`); Saga.onDefend();
          } else {
            if (!near) a.prog += dt / 48; else a.prog = Math.max(0, a.prog - dt / 30);
            if (a.prog >= 1) {
              a.tc.conquered = false; this.lost++; this.atk = null; this.atkT = 360;
              G.peds = G.peds.filter(p => p.war !== a.tc.id);
              G.peds.push({ id: 'lt_' + a.tc.id, role: 'rival_lt', cornerId: a.tc.id, charRole: 'rival', x: a.tc.x, y: a.tc.y - 25, angle: Math.PI / 2, walkPhase: 0, hp: 150, maxHp: 150, moveTimer: 2, shootCd: 0, strafeDir: 1 });
              Fama.add(-3); G.notify('🏴', `HAS PERDIDO ${a.tc.name}. Han puesto un teniente nuevo: recupérala`, 'warn'); G.updateHud();
            }
          }
        } else if (cq.length && pos.x > 0 && pos.x < WORLD_SIZE && Golpe.ph === 0 && !Saga.busy() && !MG.active) {
          this.atkT -= dt; if (this.atkT <= 0) { if (!this.start()) this.atkT = 60; }
        }
        // represalia: te queman un coche junto al Piso Franco
        if (cq.length && Fama.v >= 25) {
          this.repT -= dt;
          if (this.repT <= 0) {
            this.repT = 700 + Math.random() * 300;
            const car = G.vehicles.find(v => v !== P.inVehicle && !v.isCivilTraffic && !v.isPoliceAI && !v.isGolpe && Math.hypot(v.x - 470, v.y - 545) < 520 && Math.hypot(v.x - pos.x, v.y - pos.y) > 260);
            if (car) { G.fireZones.push({ x: car.x, y: car.y, life: 7 }); car.hp = 0; G.notify('🔥', `REPRESALIA: los de Bellvitge te han quemado un ${VEHICLES[car.specKey].name} junto al Piso Franco`, 'warn'); G.stat('represalias'); }
          }
        }
      },
      renderWorld(ctx) {
        const G = Game; if (!this.atk) return; const a = this.atk, tc = a.tc, pu = 0.5 + 0.5 * Math.sin(G.tick * 6);
        ctx.strokeStyle = `rgba(248,113,113,${0.5 + 0.4 * pu})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(tc.x, tc.y, 330, 0, Math.PI * 2); ctx.setLineDash([14, 10]); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(12,10,9,0.8)'; ctx.fillRect(tc.x - 60, tc.y - 78, 120, 12); ctx.fillStyle = '#ef4444'; ctx.fillRect(tc.x - 58, tc.y - 76, 116 * a.prog, 8);
        ctx.font = 'bold 11px "Share Tech Mono", monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#fca5a5'; ctx.fillText(`⚔️ QUEDAN ${this.left()}`, tc.x, tc.y - 84);
      }
    };

    /* ---------- ÁLBUM DE CROMOS ---------- */
    const Cromos = {
      got: {}, t: 2,
      L: [
        ['puente', '🔌', 'Manitas', 'Haz 3 puentes', () => (Game.stats.puentes || 0) >= 3],
        ['derrape', '💨', 'De lado', 'Puntúa 10 derrapes con clase', () => (Game.stats.derrapes || 0) >= 10],
        ['atropello', '🚗', 'Paso de cebra', '25 atropellos', () => (Game.stats.atropellos || 0) >= 25],
        ['metro', '🚇', 'Colado', 'Viaja en metro', () => (Game.stats.metro || 0) >= 1],
        ['bus', '🚌', 'Línea 14', 'Roba un autobús', () => !!(Game.player.inVehicle && Game.player.inVehicle.specKey === 'bus')],
        ['golpe', '💰', 'El furgón', 'Completa el golpe del furgón', () => (Game.stats.golpes || 0) >= 1],
        ['golpe3', '🏦', 'Profesional', 'Tres golpes al furgón', () => (Game.stats.golpes || 0) >= 3],
        ['banda1', '🤝', 'Sangre nueva', 'Ficha a tu primer colega', () => Banda.count() >= 1],
        ['banda3', '👥', 'La banda del Besòs', 'Reúne a los tres', () => Banda.count() >= 3],
        ['esquina', '🎨', 'Territorio', 'Conquista una esquina', () => Guerra.conq().length >= 1],
        ['bellvitge', '🏴', 'Bellvitge es tuyo', 'Conquista las tres esquinas', () => Guerra.conq().length >= 3],
        ['defensa', '⚔️', 'Ni un paso atrás', 'Defiende una esquina', () => Guerra.defended >= 1],
        ['cazador', '🎯', 'Cazador cazado', 'Acaba con un cazarrecompensas', () => (Game.stats.cazadores || 0) >= 1],
        ['heli', '🚁', 'Cóndor ciego', 'Haz que el helicóptero te pierda', () => (Game.stats.helis || 0) >= 1],
        ['fama3', '⭐', 'En los papeles', 'Llega a fama ★★★', () => Fama.stars() >= 3],
        ['leyenda', '👑', 'Leyenda', 'Llega a fama ★★★★★', () => Fama.stars() >= 5],
        ['joyeria', '💎', 'Brillantes', 'Atraca la joyería', () => Saga.s > 4],
        ['final', '🎬', 'Fin', 'Termina la historia', () => !!Saga.ending]
      ],
      update(dt) {
        this.t -= dt; if (this.t > 0) return; this.t = 2;
        this.L.forEach(c => { if (!this.got[c[0]] && c[4]()) { this.got[c[0]] = 1; Fama.add(2, ''); Game.notify('🃏', `CROMO CONSEGUIDO: ${c[1]} ${c[2]} (${Object.keys(this.got).length}/${this.L.length})`, 'info'); AudioEngine.playOneShot(880, 'triangle', 0.12, 0.07, 1320); } });
      }
    };

    /* ---------- SAGA: actos II y III con tres finales ---------- */
    const Saga = {
      s: 0, st: null, ending: null, joy: null, vargas: null, introT: 3, retryT: 0, loot: 0,
      M: [
        { t: 'ACTO II · SANGRE NUEVA', b: 'Solo no se llega lejos. Busca a <b>El Rubio</b> junto a los Billares (o a quien se fíe de ti) y fíchalo para la banda.', h: 'FICHA A TU PRIMER COLEGA', rw: 500 },
        { t: 'ACTO II · LA ESQUINA ES NUESTRA', b: 'Bellvitge no perdona. Conquista una esquina (tumba al teniente y píntala) y <b>aguanta el contraataque</b> cuando vengan a recuperarla.', h: 'CONQUISTA Y DEFIENDE UNA ESQUINA', rw: 800 },
        { t: 'ACTO II · EL FURGÓN', b: 'El Soplón tiene un chivatazo junto al Piso Franco. Da <b>el golpe del furgón blindado</b>. Que hablen de ti.', h: 'DA EL GOLPE DEL FURGÓN', rw: 1000 },
        { t: 'ACTO III · PRECIO A TU CABEZA', b: 'Vargas ha puesto dinero encima de la mesa. Viene a por ti <b>El Malagueño</b>, y ese no falla dos veces. Que no vuelva a casa.', h: 'ACABA CON EL MALAGUEÑO', rw: 1200 },
        { t: 'ACTO III · LA JOYERÍA', b: 'Para ir a por Vargas hace falta dinero de verdad. La <b>Joyería El Diamante</b>, en el Centro. Hacen falta <b>dos colegas</b> en la banda. Revienta la cámara y vuelve al Piso Franco.', h: 'ATRACA LA JOYERÍA', rw: 0 },
        { t: 'ACTO III · AJUSTE DE CUENTAS', b: 'Vargas sabe que vas a por él y huye con las libretas donde lo apunta todo. Sale del <b>Bar El Chato</b>. <b>Páralo a embestidas</b> antes de que cruce la ciudad. Si te cogen esta vez, no sales.', h: 'PARA EL COCHE DE VARGAS', rw: 0 }
      ],
      on() { return Game.campaignStep >= Game.campaignMissions.length; },
      busy() { return this.on() && !this.ending && this.st && (this.st.ph > 0); },
      brief() { const m = this.M[this.s]; openModal('📖 ' + m.t, `<p style="margin:0">${m.b}</p>`, `<button class="btn-84 btn-amber" onclick="closeModal()">▶ VAMOS</button>`); },
      begin() {
        const G = Game; this.st = { ph: 0, t: 0, base: { golpes: G.stats.golpes || 0, def: Guerra.defended } };
        if (this.s === 4 && !this.joy) { const p = v6spot(1250, 1260, 40); this.joy = { x: p.x, y: p.y, angle: 0, cd: 0 }; }
        this.brief();
      },
      done(extra) {
        const G = Game, m = this.M[this.s];
        if (m.rw) { G.player.pelas += m.rw; AudioEngine.playCash(); }
        G.addRespect(60); Fama.add(5, 'historia'); showToast(`📖 ${m.t.split('· ')[1]} completado${m.rw ? ` · +${v5fmt(m.rw)} PTA` : ''}`);
        this.s++; this.st = null; this.introT = extra || 6; G.saveGame(true);
      },
      onHunter(h) { if (this.on() && this.s === 3 && h.saga) this.done(); },
      onDefend() { },
      hud() {
        if (!this.on()) return null;
        if (this.ending) return { rey: '👑 EL REY DEL BESÒS', costa: '🌴 RETIRADO EN LA COSTA', preso: '⛓ LA MODELO · puedes repetir el final desde el álbum' }[this.ending];
        if (!this.st) return 'NUEVO CAPÍTULO…';
        const m = this.M[this.s], G = Game;
        if (this.s === 1) return Guerra.conq().length ? (Guerra.atk ? `⚔️ DEFIENDE ${Guerra.atk.tc.name}` : 'AGUANTA: VIENEN A POR TU ESQUINA') : 'CONQUISTA UNA ESQUINA DE BELLVITGE';
        if (this.s === 4) return this.st.ph === 2 ? `💎 ${v5fmt(this.loot)} PTA EN JOYAS · AL PISO FRANCO` : (Banda.count() < 2 ? `JOYERÍA: TE FALTAN COLEGAS (${Banda.count()}/2)` : m.h);
        if (this.s === 5 && this.st.ph === 1) return `PARA A VARGAS · ⏱ ${Math.ceil(this.st.t)}s`;
        return m.h;
      },
      waypoint() {
        if (!this.on() || this.ending || !this.st) return null;
        if (this.s === 0) { const id = Object.keys(Banda.DEF).find(i => !Banda.m[i] && Fama.v >= Banda.DEF[i].fama); return id && Banda.spots ? { x: Banda.spots[id].x, y: Banda.spots[id].y, color: '#4ade80' } : null; }
        if (this.s === 1) { const tc = Game.turfCorners.find(c => !c.conquered); return Guerra.conq().length ? null : (tc ? { x: tc.x, y: tc.y, color: '#f87171' } : null); }
        if (this.s === 2) return Golpe.spot && Golpe.ph === 0 ? { x: Golpe.spot.x, y: Golpe.spot.y, color: '#facc15' } : null;
        if (this.s === 3) return Fama.hunter ? { x: Fama.hunter.x, y: Fama.hunter.y, color: '#e879f9' } : null;
        if (this.s === 4) return this.st.ph === 2 ? { x: 470, y: 545, color: '#4ade80' } : (this.joy ? { x: this.joy.x, y: this.joy.y, color: '#67e8f9' } : null);
        if (this.s === 5) return this.vargas ? { x: this.vargas.x, y: this.vargas.y, color: '#f87171' } : { x: 1440, y: 980, color: '#38bdf8' };
        return null;
      },
      context() {
        const P = Game.player;
        if (!this.on() || this.ending || !this.st) return null;
        if (this.s === 4 && this.st.ph < 2 && this.joy && Math.hypot(P.x - this.joy.x, P.y - this.joy.y) < 62) return { type: 'v5', icon: '💎', label: 'ATRACAR\nJOYERÍA', border: '#67e8f9', bg: 'rgba(22,78,99,0.92)', run: () => this.joyeria() };
        if (this.s === 5 && this.st.ph === 0 && Math.hypot(P.x - 1440, P.y - 980) < 150 && !this.vargas) return null;
        if (this.s === 5 && this.st.ph === 2 && this.vargas && Math.hypot(P.x - this.vargas.x, P.y - this.vargas.y) < 80) return { type: 'v5', icon: '📓', label: 'VARGAS', border: '#f87171', bg: 'rgba(127,29,29,0.92)', run: () => this.choice() };
        return null;
      },
      joyeria() {
        const G = Game;
        if (MG.active) return;
        if (Banda.count() < 2) { showToast('💎 Esto no se hace solo: necesitas dos colegas en la banda'); return; }
        if (this.joy.cd > 0) { showToast(`🚨 Aún hay jaleo en la joyería. Espera ${Math.ceil(this.joy.cd)} s`); return; }
        MG.start('safe', { b: { name: 'JOYERÍA EL DIAMANTE', bg: 'mg_joy' }, title: '💎 REVENTANDO LA CÁMARA DE LA JOYERÍA', done: (r) => {
          if (r.win) {
            this.loot = Math.round(9000 * (Banda.has('mudo') ? 1.25 : 1) * (1 + Fama.v / 200) / 50) * 50; this.st.ph = 2; AudioEngine.playCash(); G.camera.shake = 12;
            if (G.player.calenton < 5) G.addCalenton(5 - G.player.calenton); Cine.snap(); Cine.slow(1.1, 0.3, '¡TODO AL SACO!', true);
            G.triggerPoliceRadio('A TODAS LAS UNIDADES: atraco en la Joyería El Diamante. Cóndor-1, despegue inmediato.'); showToast(`💎 ${v5fmt(this.loot)} PTA en joyas. ¡Al Piso Franco!`);
          } else { this.joy.cd = 20; G.addCalenton(2); showToast('🚨 ¡Ha saltado la alarma! Vuelve a intentarlo cuando se calme'); }
        } });
      },
      spawnVargas() {
        const G = Game; let sp = null; for (let i = 0; i < 8 && !sp; i++) sp = G.roadSpawnPoint(1440, 1010, 60 + i * 30, 260 + i * 40);
        if (!sp) return false;
        const v = Golpe.mkVeh('santana', sp.x, sp.y, sp.angle, { vargas: true, noBoom: true, hp: 560, maxHp: 560, panicTimer: 99999, sprite: V6I.ok('vargas') ? 'vargas4x4' : VEHICLES.santana.sprite }); G.vehicles.push(v);
        this.vargas = v; this.st.ph = 1; this.st.t = 170; this.st.last = v.hp; G.addCalenton(Math.max(0, 3 - G.player.calenton));
        G.notify('🚨', 'VARGAS HUYE en un todoterreno. ¡Embístelo hasta pararlo!', 'warn'); G.triggerPoliceRadio('INSPECTOR VARGAS A TODAS LAS UNIDADES: me persigue un quinqui. ¡Disparen a matar!');
        return true;
      },
      choice() {
        openModal('📓 LAS LIBRETAS DE VARGAS', `<p style="margin:0 0 8px">Vargas, sangrando contra el volante, te tiende un maletín: <i>"Ahí está todo. Nombres, cuentas, sobres. Cógelo y déjame ir. O quédate con el negocio, que alguien tiene que llevarlo."</i></p><p style="margin:0;color:#a8a29e;font-size:12px">Esta decisión cierra la historia.</p>`,
          `<button class="btn-84 btn-amber" style="display:block;width:100%;margin:4px 0" onclick="Saga.end('rey')">👑 Quedarte con su red: el barrio es tuyo</button><button class="btn-84 btn-blue" style="display:block;width:100%;margin:4px 0" onclick="Saga.end('costa')">📰 Llevar las libretas a El Suceso, coger el dinero y desaparecer</button>`);
      },
      end(kind) {
        const G = Game, P = G.player, al = Golpe.alias(); closeModal(); this.ending = kind; this.st = null;
        if (this.vargas) { const v = this.vargas; v.noBoom = false; setTimeout(() => { v.gone = true; }, 20000); this.vargas = null; }
        G.vehicles.forEach(v => { if (v.isPoliceAI) v.gone = true; }); P.calenton = 0; Heli.on = false;
        const base = { fecha: '23 de diciembre de 1984', photo: Cine.shot };
        if (kind === 'rey') {
          P.pelas += 6000; Fama.add(100);
          Cine.portada(Object.assign(base, { titular: 'Desaparece el inspector Vargas', subtitulo: `Su coche apareció vacío en el Paralelo. En el Besòs nadie sabe nada, pero todos saben quién manda ahora: «${al}».`, pie: 'El todoterreno del inspector, tal como fue hallado. (Foto: El Suceso)',
            parte: ['FINAL: EL REY DEL BESÒS', 'VARGAS: desaparecido', 'RECAUDACIÓN: ×2', `FAMA: LEYENDA`], texto: [`BARCELONA.— La Jefatura ha abierto una investigación interna tras la desaparición del inspector Vargas, cuyos negocios, según fuentes del barrio, "ya tienen nuevo dueño".`, `Las esquinas siguen pagando. Los sobres siguen llegando. Solo ha cambiado el nombre al que van dirigidos.`, `"Antes mandaba un policía y ahora manda uno de los nuestros", resume un vecino. "Tampoco sé si es mejor".`] }));
        } else if (kind === 'costa') {
          P.pelas += 15000; Fama.add(20);
          Cine.portada(Object.assign(base, { titular: 'Las libretas de Vargas: todos los nombres', subtitulo: `Un sobre anónimo llega a esta redacción con la contabilidad secreta del inspector. De «${al}» solo queda un piso vacío en el Besòs.`, pie: 'El coche del inspector, detenido tras la persecución. (Foto: El Suceso)',
            parte: ['FINAL: A LA COSTA', 'VARGAS: detenido', 'BOTÍN: +15.000 PTA', 'PARADERO: desconocido'], texto: [`BARCELONA.— El Suceso publica hoy en exclusiva los cuadernos donde el inspector Vargas anotó durante años sobornos, encargos y traiciones. Esta mañana ha sido detenido por sus propios compañeros.`, `Del remitente no hay rastro. Dicen que alguien que se le parece ha comprado un chiringuito en la costa y que paga siempre al contado.`, `En el barrio le guardan el sitio en la barra. Por si vuelve.`] }));
        } else {
          P.pelas = Math.floor(P.pelas * 0.5);
          Cine.portada(Object.assign(base, { titular: `Cae «${al}»: de cabeza a la Modelo`, subtitulo: 'El inspector Vargas se cuelga la medalla y sigue en su despacho. Las libretas no han aparecido.', pie: 'La detención, anoche, en plena calle. (Foto: El Suceso)',
            parte: ['FINAL: PRESO', 'VARGAS: condecorado', 'CONDENA: seis años y un día', 'AHORROS: la mitad, para el abogado'], texto: [`BARCELONA.— Termina así la carrera del quinqui más buscado del extrarradio. Ingresó anoche en la cárcel Modelo.`, `"El que la hace la paga", declaró el inspector Vargas a la salida del juzgado, sonriente.`, `En el Besòs han pintado su nombre en una tapia. Dicen que en la Modelo también se puede salir. Dicen.`] }));
        }
        G.stat('finales'); G.saveGame(true);
      },
      replay() { this.ending = null; this.s = 5; this.st = null; this.introT = 1; closeModal(); showToast('🎬 Vargas vuelve a estar en el Bar El Chato'); },
      busted() { if (this.on() && !this.ending && this.st && this.s === 5 && this.st.ph >= 1) { Cine.snap(); this.end('preso'); return true; } if (this.on() && this.st && this.s === 4 && this.st.ph === 2) { this.st.ph = 0; this.loot = 0; showToast('💎 Has perdido las joyas. Habrá que volver a la joyería'); } return false; },
      update(dt) {
        const G = Game, P = G.player, pos = v5pos();
        if (!this.on() || this.ending) return;
        if (this.s >= this.M.length) return;
        if (!this.st) { this.introT -= dt; if (this.introT <= 0 && !MG.active && !Cine.open && Golpe.ph === 0) this.begin(); return; }
        const st = this.st;
        if (this.joy && this.joy.cd > 0) this.joy.cd -= dt;
        if (this.s === 0) { if (Banda.count() >= 1) this.done(); }
        else if (this.s === 1) {
          if (Guerra.defended > st.base.def) this.done();
          else if (Guerra.conq().length && !Guerra.atk) { st.t += dt; if (st.t > 25 && Guerra.atkT > 1) Guerra.atkT = 1; }
        }
        else if (this.s === 2) { if ((G.stats.golpes || 0) > st.base.golpes) this.done(14); }
        else if (this.s === 3) {
          if (!Fama.hunter) { st.t += dt; if (st.t > 6) { const h = Fama.spawnHunter('EL MALAGUEÑO', 230); if (h) h.saga = true; else st.t = 0; } }
          else if (!Fama.hunter.saga) Fama.hunter.saga = true;
        }
        else if (this.s === 4) {
          if (st.ph === 2 && Math.hypot(pos.x - 470, pos.y - 545) < 90) {
            const near = G.vehicles.some(c => c.isPoliceAI && Math.hypot(c.x - pos.x, c.y - pos.y) < 330) || G.peds.some(p => p.role === 'police' && Math.hypot(p.x - pos.x, p.y - pos.y) < 260) || (Heli.on && Math.hypot(Heli.sx - pos.x, Heli.sy - pos.y) < 170);
            if (near) { st.w = (st.w || 0) - dt; if (st.w <= 0) { st.w = 3; showToast('👮 Con la pasma encima no puedes entrar: despístalos'); } }
            else {
              const part = Math.round(this.loot * 0.08 * Banda.count()); P.pelas += this.loot - part; G.addScore(2500, 'GOLPE A LA JOYERÍA', '#67e8f9'); Fama.add(15, 'la joyería'); G.stat('joyerias');
              const al = Golpe.alias();
              Cine.portada({ fecha: '19 de diciembre de 1984', photo: Cine.shot, titular: 'Vacían la Joyería El Diamante', subtitulo: `La banda de «${al}» revienta la cámara acorazada y huye con ${v5fmt(this.loot)} pesetas en joyas ante las narices de la policía.`, pie: 'Los alrededores de la joyería, instantes después del atraco. (Foto: El Suceso)',
                parte: [`BOTÍN: ${v5fmt(this.loot)} PTA`, `PARTE DE LA BANDA: ${v5fmt(part)} PTA`, `IMPLICADOS: ${Banda.count() + 1}`, 'DETENIDOS: 0'], texto: [`BARCELONA.— Golpe limpio y a plena luz. Tres o cuatro individuos, según los testigos, entraron en la joyería más conocida del Centro y salieron con todo el género.`, `La policía desplegó el helicóptero sin resultado. "Conocen cada callejón", admite un agente.`, `El inspector Vargas, visiblemente nervioso, ha prometido detenciones "en cuestión de días".`] });
              this.done(8);
            }
          }
        }
        else if (this.s === 5) {
          if (st.ph === 0) { if (Math.hypot(pos.x - 1440, pos.y - 980) < 420) { if (!this.spawnVargas()) { st.t += dt; } } }
          else if (st.ph === 1) {
            const v = this.vargas; st.t -= dt;
            if (!v || !G.vehicles.includes(v)) { this.vargas = null; st.ph = 0; return; }
            if (v.hp < st.last) v.hp -= (st.last - v.hp) * (Banda.has('mudo') ? 4.2 : 3.2); st.last = v.hp;
            if (v.hp <= 150) { v.hp = 150; v.isCivilTraffic = false; v.stopped = true; v.curAiSpeed = 0; st.ph = 2; G.camera.shake = 14; AudioEngine.playCrash(1); Cine.slow(1.4, 0.22, '¡VARGAS, PARADO!', true); setTimeout(() => Cine.snap(), 120); showToast('📓 Bájate y acércate al coche de Vargas'); }
            else if (st.t <= 0) { v.gone = true; this.vargas = null; st.t = 0; G.notify('💨', 'Vargas se ha escapado. Volverá por el Bar El Chato: inténtalo otra vez', 'warn'); st.ph = -1; st.wait = 25; }
          } else if (st.ph === -1) { st.wait -= dt; if (st.wait <= 0) st.ph = 0; }
        }
      },
      renderWorld(ctx) {
        const G = Game; if (!this.on() || this.ending || !this.st) return;
        if (this.s === 4 && this.joy && this.st.ph < 2) { const j = this.joy; v6ring(ctx, j.x, j.y, 'rgba(103,232,249,1)', true); ctx.font = 'bold 12px "Chakra Petch", sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#000'; ctx.fillText('JOYERÍA EL DIAMANTE', j.x + 1, j.y - 39); ctx.fillStyle = '#67e8f9'; ctx.fillText('JOYERÍA EL DIAMANTE', j.x, j.y - 40); ctx.font = '22px sans-serif'; ctx.fillText('💎', j.x, j.y + 8 + Math.sin(G.tick * 3) * 3); }
        if (this.vargas) { const v = this.vargas, pu = 0.5 + 0.5 * Math.sin(G.tick * 6); ctx.strokeStyle = `rgba(248,113,113,${0.5 + 0.4 * pu})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(v.x, v.y, 46 + pu * 5, 0, Math.PI * 2); ctx.stroke(); ctx.font = 'bold 11px "Share Tech Mono", monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#fca5a5'; ctx.fillText('VARGAS', v.x, v.y - 52); ctx.fillStyle = '#3f3f46'; ctx.fillRect(v.x - 24, v.y - 48, 48, 5); ctx.fillStyle = '#ef4444'; ctx.fillRect(v.x - 24, v.y - 48, 48 * v5clamp((v.hp - 150) / 410, 0, 1), 5); }
      }
    };

    /* ---------- anti-atasco: nunca te quedas dentro de un muro, un control o fuera del mapa ---------- */
    const Libre = {
      spot(x, y, r) {
        const G = Game; if (!G.collidesWorld(x, y, r)) return null;
        for (let d = 6; d <= 420; d += 6) for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8 + d * 0.11, nx = x + Math.cos(a) * d, ny = y + Math.sin(a) * d; if (!G.collidesWorld(nx, ny, r + 1)) return { x: nx, y: ny }; }
        return { x: 470, y: 600 };
      },
      exit(v) {
        const G = Game, P = G.player, a = v.angle, hw = (VEHICLES[v.specKey] || { w: 56 }).w / 2;
        const c = [[a - Math.PI / 2, 32], [a + Math.PI / 2, 32], [a + Math.PI, hw + 18], [a, hw + 18], [a - Math.PI / 2, 46], [a + Math.PI / 2, 46]];
        for (const [an, d] of c) { const x = v.x + Math.cos(an) * d, y = v.y + Math.sin(an) * d; if (!G.collidesWorld(x, y, 13)) { P.x = x; P.y = y; return; } }
        const s = this.spot(v.x, v.y, 13); if (s) { P.x = s.x; P.y = s.y; } else { P.x = v.x; P.y = v.y; }
      },
      update() {
        const G = Game, P = G.player, v = P.inVehicle;
        if (v) { const r = (VEHICLES[v.specKey] || { w: 56 }).w * 0.4, s = this.spot(v.x, v.y, r); if (s) { v.x = s.x; v.y = s.y; v.vx *= 0.3; v.vy *= 0.3; P.x = v.x; P.y = v.y; } }
        else { const s = this.spot(P.x, P.y, 12); if (s) { P.x = s.x; P.y = s.y; P.vx = P.vy = 0; } }
      }
    };

    /* ---------- pegamento, guardado y álbum ---------- */
    const V6 = {
      portadas: [],
      update(dt) { Libre.update(); const pp = v5pos(); SpriteAtlas.tex.vargas4x4 = V6I.vargas; SpriteAtlas.tex.patrulla_ctrl = V6I.patrulla; Game.peds.forEach(p => { if (!p.bb) { if (p.crew) p.bb = p.crew; else if (p.hunter) p.bb = 'cazador'; else if (p.golpeGuard) p.bb = 'vigilante'; else if (p.war) p.bb = 'rival'; } if (p.pin && (Math.hypot(pp.x - p.x, pp.y - p.y) > 330 || (p.fctrl && Game.player.calenton < 1))) { p.x = p.pin.x; p.y = p.pin.y; } }); Fama.update(dt); Banda.update(dt); Guerra.update(dt); Cromos.update(dt); Saga.update(dt); },
      context() { return Saga.context() || Banda.context(); },
      waypoint() { return Guerra.waypoint() || Saga.waypoint(); },
      renderWorld(ctx) { Banda.renderWorld(ctx); Guerra.renderWorld(ctx); Fama.renderWorld(ctx); Saga.renderWorld(ctx); },
      hud(ctx, w, h) { Banda.hud(ctx, w, h); },
      renderGround(ctx) { const j = Saga.joy; if (j && Saga.on() && !Saga.ending && Saga.s === 4 && V6I.ok('joyeria')) { const im = V6I.joyeria, ww = 120, hh = ww * im.naturalHeight / im.naturalWidth; ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(j.x - ww / 2 + 8, j.y - 46 - hh + 10, ww, hh); ctx.drawImage(im, j.x - ww / 2, j.y - 46 - hh, ww, hh); } },
      openAlbum() {
        const G = Game, n = Object.keys(Cromos.got).length, s = Fama.stars();
        const fr = V6I.ok('cromo'); const cards = Cromos.L.map(c => { const g = Cromos.got[c[0]]; return g && fr ? `<div style="aspect-ratio:3/4;background:url(${V6I_SRC.cromo}) center/100% 100% no-repeat;padding:15% 13% 20%;text-align:center;display:flex;flex-direction:column;justify-content:center;filter:drop-shadow(0 2px 3px #000)"><div style="font-size:26px;line-height:1.1">${c[1]}</div><div style="font-size:10px;font-weight:800;color:#422006;line-height:1.1">${c[2]}</div><div style="font-size:8.5px;color:#57534e;line-height:1.1">${c[3]}</div></div>` : `<div style="aspect-ratio:3/4;border:2px dashed #57534e;border-radius:8px;padding:6px 4px;text-align:center;background:rgba(28,25,23,0.75);display:flex;flex-direction:column;justify-content:center"><div style="font-size:24px;filter:grayscale(1) brightness(0.5)">${c[1]}</div><div style="font-size:10px;font-weight:700;color:#a8a29e">${g ? c[2] : '???'}</div><div style="font-size:9px;color:#a8a29e;line-height:1.15">${c[3]}</div></div>`; }).join('');
        const stars = (n) => V6I.ok('star1') ? (v6img('star1', 16, 'vertical-align:-3px').repeat(n) + v6img('star0', 16, 'vertical-align:-3px;opacity:.7').repeat(5 - n)) : '★'.repeat(n) + '☆'.repeat(5 - n);
        const crew = Object.keys(Banda.DEF).map(id => { const d = Banda.DEF[id], c = Banda.m[id]; return `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:4px 0;border-bottom:1px solid #292524">${v6img('r_' + id, 44, `height:44px;border-radius:6px;flex:none;${c ? '' : 'filter:grayscale(1) brightness(.6)'}`)}<span style="flex:1"><b style="color:${c ? '#86efac' : '#a8a29e'}">${d.name}</b> · ${d.rol}<br><span style="font-size:10px;color:#a8a29e">${c ? (c.down > 0 ? `🚑 herido, vuelve en ${Math.ceil(c.down)} s` : d.desc) : `Sin fichar · ${v5fmt(d.fee)} PTA · fama ${d.fama}`}</span></span>${c ? `<button class="btn-84 btn-blue" style="font-size:10px;padding:2px 6px" onclick="Banda.fire('${id}')">Despedir</button>` : ''}</div>`; }).join('');
        const corners = G.turfCorners.map(c => `<span style="color:${c.conquered ? '#4ade80' : '#f87171'}">${c.conquered ? '🏴' : '⚔️'} ${c.name}</span>`).join(' · ');
        const ports = this.portadas.length ? this.portadas.map((p, i) => `<button class="btn-84 btn-amber" style="display:block;width:100%;margin:3px 0;text-align:left;font-size:11px" onclick="V6.showPortada(${i})">📰 ${p.titular}</button>`).join('') : '<span style="color:#a8a29e;font-size:11px">Aún no has salido en los papeles.</span>';
        openModal('📒 ÁLBUM DEL BARRIO',
          `<div style="max-height:62vh;overflow:auto;padding:6px 8px;border-radius:6px;background:linear-gradient(rgba(28,25,23,.88),rgba(28,25,23,.93)),url(${V6I_SRC.album || ''}) center/cover"><div style="color:#f0abfc;font-weight:700;margin-bottom:4px">FAMA ${stars(s)} ${Math.floor(Fama.v)}/100 · ${Fama.names[s]}</div>
           <div style="font-weight:700;color:#fbbf24;margin:6px 0 3px">🃏 CROMOS ${n}/${Cromos.L.length}</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:6px">${cards}</div>
           <div style="font-weight:700;color:#86efac;margin:10px 0 3px">🤝 LA BANDA</div>${crew}
           <div style="font-weight:700;color:#fca5a5;margin:10px 0 3px">⚔️ GUERRA DE BARRIOS</div><div style="font-size:12px">${corners}<br><span style="color:#a8a29e">Defensas: ${Guerra.defended} · Perdidas: ${Guerra.lost} · Cada esquina paga 220 PTA por recaudación</span></div>
           <div style="font-weight:700;color:#fde68a;margin:10px 0 3px">📰 HEMEROTECA</div>${ports}
           ${Saga.ending ? `<div style="margin-top:10px"><button class="btn-84 btn-blue" onclick="Saga.replay()">🎬 Repetir el final con Vargas</button></div>` : ''}</div>`,
          `<button class="btn-84 btn-amber" onclick="closeModal()">Cerrar</button>`);
      },
      showPortada(i) { closeModal(); V6.replaying = true; Cine.portada(this.portadas[i]); V6.replaying = false; },
      save() {
        const crew = {}; for (const id in Banda.m) crew[id] = { hp: Banda.m[id].hp, down: Banda.m[id].down };
        return { fama: Fama.v, crew, cromos: Cromos.got, saga: { s: Saga.s, ending: Saga.ending }, guerra: { d: Guerra.defended, l: Guerra.lost, inc: Guerra.incT }, golpe: { cd: Math.max(0, Golpe.cd), ph: Golpe.ph === 3 ? 3 : 0, loot: Golpe.loot }, portadas: this.portadas.map((p, i) => Object.assign({}, p, { photo: i === 0 ? p.photo : null })), lux: Lux.q, cine: Cine.mode };
      },
      load(d) {
        if (!d) return;
        Fama.v = d.fama || 0; Cromos.got = d.cromos || {}; Banda.m = {}; for (const id in (d.crew || {})) if (Banda.DEF[id]) Banda.m[id] = { hp: d.crew[id].hp, down: d.crew[id].down || 0 };
        if (d.saga) { Saga.s = d.saga.s || 0; Saga.ending = d.saga.ending || null; Saga.st = null; }
        if (d.guerra) { Guerra.defended = d.guerra.d || 0; Guerra.lost = d.guerra.l || 0; Guerra.incT = d.guerra.inc || 0; }
        if (d.golpe) { Golpe.cd = d.golpe.cd || 0; if (d.golpe.ph === 3) { Golpe.ph = 3; Golpe.loot = d.golpe.loot || 0; Golpe.base = { atr: Game.stats.atropellos || 0, score: Game.player.score || 0, clock: Game.clock }; } }
        this.portadas = d.portadas || []; Fama.sync();
      }
    };
    Game.saveExtra = function () { return { v6: V6.save() }; };
    Game.loadExtra = function (e) { if (e && e.v6) V6.load(e.v6); };
    // enganches sobre lo que ya existe
    (() => {
      const w = (obj, k, fn) => { const o = obj[k]; obj[k] = function (...a) { return fn.call(this, o, ...a); }; };
      w(Game, 'interact', function (o, first) { const v = this.player.inVehicle; o.call(this, first); if (v && !this.player.inVehicle) Libre.exit(v); });
      w(Cine, 'portada', function (o, d) { o.call(this, d); const hj = document.querySelector('#portada .hoja'); if (hj && V6I_SRC.papel) { hj.style.backgroundImage = `url(${V6I_SRC.papel})`; hj.style.backgroundSize = 'cover'; } if (!V6.replaying) { V6.portadas.unshift(d); V6.portadas = V6.portadas.slice(0, 5); Fama.add(2, ''); } });
      w(Golpe, 'crack', function (o) { const st = MG.start; MG.start = function (t, op) { if (op && op.b) op.b.bg = 'mg_furgon'; return st.call(this, t, op); }; try { o.call(this); } finally { MG.start = st; } });
      w(Golpe, 'offer', function (o) { o.call(this); if (this.cd > 0) return; const b = document.getElementById('modalBody'); if (b && V6I_SRC.banner) b.insertAdjacentHTML('afterbegin', `<div style="position:relative;margin-bottom:8px"><img src="${V6I_SRC.banner}" style="width:100%;border-radius:6px;display:block">${v6img('r_soplon', 72, 'height:72px;position:absolute;left:8px;bottom:8px;border-radius:8px;border:2px solid #fbbf24')}</div>`); });
      w(City, 'metroModal', function (o, st) { o.call(this, st); const b = document.getElementById('modalBody'); if (b && V6I_SRC.metro && document.getElementById('modalOverlay').style.display === 'flex' && /METRO/.test(document.getElementById('modalTitle').textContent)) b.insertAdjacentHTML('afterbegin', `<img src="${V6I_SRC.metro}" style="width:100%;max-height:150px;object-fit:cover;border-radius:6px;display:block;margin-bottom:8px">`); });
      w(Golpe, 'grab', function (o) { o.call(this); this.loot = Math.round(this.loot * (Banda.has('mudo') ? 1.25 : 1) * (1 + Fama.v / 200) / 50) * 50; });
      w(Golpe, 'win', function (o) { const part = Math.round(this.loot * 0.08 * Banda.count()); o.call(this); if (part) { Game.player.pelas -= part; showToast(`🤝 La banda se lleva su parte: ${v5fmt(part)} PTA`); } Fama.add(12, 'el furgón'); });
      w(Golpe, 'busted', function (o) { const r = o.call(this); if (r) Fama.add(-4); return r; });
      w(Game, 'completeRobbery', function (o, b) { o.call(this, b); Fama.add(b.type === 'bank' ? 6 : 3, b.type === 'bank' ? 'atraco al banco' : 'atraco'); });
      w(Game, 'addScore', function (o, n, l, c) { o.call(this, n, l, c); Fama.acc += n; });
      w(V5, 'update', function (o, dt) { o.call(this, dt); V6.update(dt); });
      w(V5, 'context', function (o) { return o.call(this) || V6.context(); });
      w(V5, 'renderGround', function (o, ctx) { o.call(this, ctx); V6.renderGround(ctx); });
      w(V5, 'renderWorld', function (o, ctx) { o.call(this, ctx); V6.renderWorld(ctx); });
      w(V5, 'renderScreen', function (o, ctx, w2, h, sx, sy) { o.call(this, ctx, w2, h, sx, sy); V6.hud(ctx, w2, h); });
      w(V5, 'onBusted', function (o) { const s = Saga.busted(); if (!s) o.call(this); else { Heli.on = false; Heli.cd = 20; } Banda.aboard = false; });
      w(Golpe, 'waypoint', function (o) { return o.call(this) || V6.waypoint(); });
      w(Heli, 'update', function (o, dt) { const was = this.on && !this.leaving; o.call(this, dt); if (was && this.leaving && Game.player.calenton >= 3) Game.stat('helis'); });
      // el Mudo embiste más fuerte al furgón
      w(Golpe, 'update', function (o, dt) { const v = this.van, h0 = v && this.ph === 1 ? v.hp : null, l0 = this.lastHp; o.call(this, dt); if (h0 !== null && this.van === v && this.ph === 1 && Banda.has('mudo') && l0 !== undefined && h0 < l0) { v.hp -= (l0 - h0) * 1.2; this.lastHp = v.hp; } });
    })();
    setTimeout(() => Fama.sync(), 50);

