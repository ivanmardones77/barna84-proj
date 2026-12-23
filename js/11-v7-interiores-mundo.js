    const V7I_SRC = {"roof_v7_recreativos": "assets/v7/roof_v7_recreativos.webp", "roof_v7_mercat_sud": "assets/v7/roof_v7_mercat_sud.webp", "roof_v7_cine_avenida": "assets/v7/roof_v7_cine_avenida.webp", "roof_v7_comisaria": "assets/v7/roof_v7_comisaria.webp", "roof_v7_cabaret": "assets/v7/roof_v7_cabaret.webp", "roof_v7_pension": "assets/v7/roof_v7_pension.webp", "roof_v7_empenos": "assets/v7/roof_v7_empenos.webp", "roof_v7_farmacia_raval": "assets/v7/roof_v7_farmacia_raval.webp", "roof_v7_desguace": "assets/v7/roof_v7_desguace.webp", "roof_v7_nave_contrabando": "assets/v7/roof_v7_nave_contrabando.webp", "roof_v7_aduana": "assets/v7/roof_v7_aduana.webp", "roof_v7_lonja": "assets/v7/roof_v7_lonja.webp", "suelo_madera": "assets/v7/suelo_madera.webp", "suelo_damero": "assets/v7/suelo_damero.webp", "suelo_verde": "assets/v7/suelo_verde.webp", "suelo_cemento": "assets/v7/suelo_cemento.webp", "suelo_marmol": "assets/v7/suelo_marmol.webp", "suelo_moqueta": "assets/v7/suelo_moqueta.webp", "mueble_barra": "assets/v7/mueble_barra.webp", "mueble_billar": "assets/v7/mueble_billar.webp", "mueble_butacas": "assets/v7/mueble_butacas.webp", "mueble_caja": "assets/v7/mueble_caja.webp", "mueble_cama": "assets/v7/mueble_cama.webp", "mueble_celda": "assets/v7/mueble_celda.webp", "mueble_escen": "assets/v7/mueble_escen.webp", "mueble_maq": "assets/v7/mueble_maq.webp", "mueble_mesa": "assets/v7/mueble_mesa.webp", "mueble_mostr": "assets/v7/mueble_mostr.webp", "mueble_puesto": "assets/v7/mueble_puesto.webp", "mueble_sofa": "assets/v7/mueble_sofa.webp", "garaje": "assets/v7/garaje.webp", "banco": "assets/v7/banco.webp", "carro_castañas": "assets/v7/carro_castanas.webp", "carro_churros": "assets/v7/carro_churros.webp", "carro_horchata": "assets/v7/carro_horchata.webp", "carro_fideuà": "assets/v7/carro_fideua.webp", "carro_sandía": "assets/v7/carro_sandia.webp", "musico_guitarra": "assets/v7/musico_guitarra.webp", "musico_acordeon": "assets/v7/musico_acordeon.webp", "pasajero": "assets/v7/pasajero.webp", "paloma": "assets/v7/paloma.webp", "paloma_pica": "assets/v7/paloma_pica.webp", "paloma_vuela": "assets/v7/paloma_vuela.webp", "gaviota": "assets/v7/gaviota.webp", "gaviota_vuela": "assets/v7/gaviota_vuela.webp", "gorrion": "assets/v7/gorrion.webp", "perro0": "assets/v7/perro0.webp", "perro0_corre": "assets/v7/perro0_corre.webp", "perro2": "assets/v7/perro2.webp", "perro1": "assets/v7/perro1.webp", "gato0": "assets/v7/gato0.webp", "gato1": "assets/v7/gato1.webp", "nino0": "assets/v7/nino0.webp", "nino1": "assets/v7/nino1.webp", "nino2": "assets/v7/nino2.webp", "balon": "assets/v7/balon.webp", "verbena": "assets/v7/verbena.webp", "cont0": "assets/v7/cont0.webp", "cont1": "assets/v7/cont1.webp", "cont2": "assets/v7/cont2.webp", "cont3": "assets/v7/cont3.webp", "cont4": "assets/v7/cont4.webp", "cont5": "assets/v7/cont5.webp", "grua": "assets/v7/grua.webp", "banner_vida": "assets/v7/banner_vida.webp", "tile_raval": "assets/v7/tile_raval.webp"};
    /* ===================== V7: MAPA AMPLIADO, INTERIORES, GARAJE, RITMO Y BARCELONA VIVA ===================== */
    const V7I = { ok(k) { const i = this[k]; return !!(i && i.complete && i.naturalWidth); } };
    if (typeof V7I_SRC !== 'undefined') lazyImages(V7I, V7I_SRC);

    const v7bill = (ctx, key, x, y, flip, hh, bob) => { const im = V7I[key], ww = hh * im.naturalWidth / im.naturalHeight; ctx.save(); ctx.translate(x, y + (bob || 0)); ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(0, hh * 0.34, ww * 0.34, Math.max(2, hh * 0.08), 0, 0, 7); ctx.fill(); if (flip) ctx.scale(-1, 1); ctx.drawImage(im, -ww / 2, -hh * 0.64, ww, hh); ctx.restore(); };

    /* ---------- MUNDO: barrios nuevos al sur ---------- */
    const Mundo = {
      NEW: [
        // Bellvitge Sur
        ['recreativos', 'arcade', 'RECREATIVOS NEVADA', 'RECREATIVOS', 'MÁQUINAS · DARDOS · BILLAR', 310, 2135, 320, '#3b1d4a', '#5b2a72', '#e879f9'],
        ['mercat_sud', 'mercado', 'MERCAT DEL SUD', 'MERCAT', 'FRUTA · BOCATAS · CHISMES', 790, 2135, 340, '#3f2f1c', '#5e4628', '#fb923c'],
        ['cine_avenida', 'cine', 'CINE AVENIDA', 'CINE', 'SESIÓN DOBLE · ESCÓNDETE A OSCURAS', 1270, 2135, 340, '#3a1616', '#5a2020', '#f87171'],
        ['comisaria', 'comisaria', 'COMISARÍA DE DISTRITO', 'POLICÍA', 'MULTAS · ARREGLOS', 1750, 2135, 320, '#1e2a3a', '#2c3e57', '#60a5fa'],
        // El Raval
        ['cabaret', 'cabaret', 'CABARET LA GATA NEGRA', 'LA GATA NEGRA', 'ESPECTÁCULO · BARRA · TRAGAPERRAS', 310, 2615, 320, '#3a0f2a', '#5a1740', '#f472b6'],
        ['pension', 'pension', 'PENSIÓN LOLA', 'PENSIÓN', 'HABITACIONES · SIN PREGUNTAS', 790, 2615, 340, '#2f2a1c', '#4a4228', '#fde047'],
        ['empenos', 'market', 'CASA DE EMPEÑOS', 'EMPEÑOS', 'COMPRA · VENDE', 1270, 2615, 340, '#3f2f1c', '#5c4526', '#f59e0b'],
        ['farmacia_raval', 'pharmacy', 'FARMACIA DEL RAVAL', 'FARMACIA RAVAL', 'ATRACAR (+700 PTA)', 1750, 2615, 320, '#193836', '#244f4c', '#22c55e'],
        // El Port
        ['desguace', 'taller', 'DESGUACE EL CHATARRERO', 'DESGUACE', 'REPARAR · BLINDAR · MATRÍCULAS', 310, 3095, 320, '#2e2a26', '#47413a', '#fb923c'],
        ['nave_contrabando', 'tienda', 'NAVE DEL CONTRABANDO', 'CONTRABANDO', 'ARMAS · HERRAMIENTAS', 790, 3095, 340, '#27303a', '#3a4756', '#38bdf8'],
        ['aduana', 'bank', 'ADUANA DEL PORT', 'ADUANA', 'CAJA FUERTE (+3.200 PTA)', 1270, 3095, 340, '#3a341c', '#57502a', '#facc15'],
        ['lonja', 'lonja', 'LONJA DEL PEIX', 'LONJA', 'PESCADO FRITO · VINO', 1750, 3095, 320, '#1c3340', '#2a4c5e', '#7dd3fc']
      ],
      build(G) {
        this.NEW.forEach(([id, type, name, neon, tag, x, y, w, wall, roof, neonColor]) => G.buildings.push({ id, type, roofKey: 'roof_v7_' + id, name, neon, tag, x, y, w, h: 260, wall, roof, neonColor, doorX: x + w / 2, doorY: y + 285, cooldown: 0, v7: true }));
        // muelle: contenedores y grúas (sin puerta)
        const cols = ['#b91c1c', '#1d4ed8', '#15803d', '#b45309', '#6d28d9', '#0f766e'];
        let k = 0;
        for (let x = 300; x < 2100; x += 170) { if (G.roadTileCols.some(c => Math.abs(c * TILE_SIZE + 48 - (x + 60)) < 110)) continue; for (let j = 0; j < 2; j++) { const c = cols[k++ % cols.length]; G.buildings.push({ id: 'cont_' + k, type: 'decor', roofKey: 'roof_v7_cont' + (k % 3), name: 'CONTENEDOR', neon: '▤', tag: 'PORT', x, y: 3600 + j * 96, w: 120, h: 62, wall: '#1c1917', roof: c, neonColor: '#e7e5e4', doorX: null, doorY: null, cooldown: 0, v7: true, cont: true }); } }
        G.oneWayRows[31] = Math.PI;
      },
      tiles: {},
      tile(r) { const k = r >= 32 ? 'suelo_cemento' : (r >= 27 ? 'tile_raval' : null); if (!k || !V7I.ok(k)) return null; if (!this.tiles[k]) { const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.drawImage(V7I[k], 0, 0, 96, 96); g.fillStyle = k === 'tile_raval' ? 'rgba(60,40,50,.18)' : 'rgba(20,30,40,.25)'; g.fillRect(0, 0, 96, 96); this.tiles[k] = c; } return this.tiles[k]; },
      district(x, y) {
        if (y >= 3040) return { id: 'neutral', key: 'port', name: 'EL PORT · ZONA FRANCA', color: '#7dd3fc' };
        if (y >= 2540) return { id: 'neutral', key: 'raval', name: 'EL RAVAL · BARRIO CHINO', color: '#f472b6' };
        return null;
      }
    };

    /* ---------- RITMO: los rivales solo atacan si los provocas ---------- */
    const Ritmo = {
      prov: 0, hp: new WeakMap(),
      rival(p) {
        const G = Game, P = G.player;
        if (p.war || p.hunter) return true;
        if (this.prov > 0) return true;
        if (p.role === 'rival_lt') return Math.hypot(P.x - p.x, P.y - p.y) < 150 || !!P.inVehicle && Math.hypot(P.inVehicle.x - p.x, P.inVehicle.y - p.y) < 110;
        return false;
      },
      update(dt) {
        const G = Game; if (this.prov > 0) this.prov -= dt;
        G.peds.forEach(p => { if (p.role !== 'rival' && p.role !== 'rival_lt') return; const h = this.hp.get(p); if (h !== undefined && p.hp < h - 0.5) { if (this.prov <= 0 && !p.war && !p.hunter) G.notify('😠', 'Has tocado a uno de Bellvitge: ahora van todos a por ti', 'warn'); this.prov = 40; } this.hp.set(p, p.hp); });
      }
    };

    /* ---------- GARAJE del Piso Franco ---------- */
    const Garaje = {
      cars: [], MAX: 4, spot: { x: 596, y: 556 }, cd: 0,
      seen(x, y, r = 260) { const G = Game; return G.vehicles.some(c => c.isPoliceAI && Math.hypot(c.x - x, c.y - y) < r) || G.peds.some(p => p.role === 'police' && !p.fctrl && Math.hypot(p.x - x, p.y - y) < r * 0.8) || (Heli.on && Math.hypot(Heli.sx - x, Heli.sy - y) < 170); },
      update(dt) {
        const G = Game, P = G.player, v = P.inVehicle; if (this.cd > 0) this.cd -= dt;
        if (!v || this.cd > 0) return;
        const inZone = Math.hypot(v.x - this.spot.x, v.y - (this.spot.y + 34)) < 40; this.dw = inZone && Math.hypot(v.vx, v.vy) < 55 ? (this.dw || 0) + dt : 0; this.hintT = inZone ? 1 : 0;
        if (this.dw > 0.6) { this.dw = 0;
          if (v.isGolpe || v.vargas) return;
          if (this.cars.length >= this.MAX) { this.cd = 4; showToast('🅿️ El garaje está lleno. Saca algún coche antes'); return; }
          if (this.seen(v.x, v.y)) { this.cd = 3; showToast('👮 Te están viendo: así no puedes meter el coche en el garaje'); return; }
          this.cars.push({ k: v.specKey, s: v.sprite, hp: Math.round(v.hp), mhp: v.maxHp, rp: !!v.repainted, arm: !!v.armored, mj: v.mej });
          G.interact(true); v.gone = true; P.x = 470; P.y = 552; this.cd = 2;
          const had = P.calenton >= 1; P.calenton = 0; G.vehicles.forEach(c => { if (c.isPoliceAI) c.gone = true; }); G.roadblocks = []; G.peds = G.peds.filter(p => !(p.role === 'police' && !p.fctrl));
          AudioEngine.playOneShot(140, 'sawtooth', 0.5, 0.06, 60); Cine.fade = 0.9; G.stat('garaje'); G.saveGame(true); G.updateHud();
          showToast(had ? '🅿️ Persiana abajo. La pasma pasa de largo: búsqueda a cero' : `🅿️ ${VEHICLES[v.specKey].name} guardado en el garaje`);
        }
      },
      context() {
        const P = Game.player;
        if (Math.hypot(P.x - this.spot.x, P.y - this.spot.y) < 44) return { type: 'v5', icon: '🅿️', label: 'GARAJE', border: '#4ade80', bg: 'rgba(20,83,45,0.92)', run: () => this.modal() };
        return null;
      },
      modal() {
        const rows = this.cars.length ? this.cars.map((c, i) => `<button class="btn-84 btn-blue" style="display:block;width:100%;margin:4px 0;text-align:left" onclick="Garaje.take(${i})">🚗 ${VEHICLES[c.k].name}${c.arm ? ' · blindado' : ''} <span style="float:right;color:#a8a29e">${Math.round(100 * c.hp / c.mhp)}%</span></button>${Mejoras.html(c, 'g' + i)}`).join('') : '<p style="color:#a8a29e;margin:0">Vacío. Entra despacio con un coche por la rampa para guardarlo.</p>';
        openModal('🅿️ GARAJE DEL PISO FRANCO', `<p style="margin:0 0 8px">Mete aquí el coche sin que te vea la policía y <b>la búsqueda se queda a cero</b>. Caben ${this.MAX}. Los coches guardados se reparan solos.</p>${rows}`, `<button class="btn-84 btn-amber" onclick="closeModal()">Cerrar</button>`);
      },
      take(i) {
        const G = Game, c = this.cars[i]; if (!c) return; closeModal(); if (Interior.on) Interior.leave(true);
        const s = Libre.spot(this.spot.x, this.spot.y + 62, 24) || { x: this.spot.x, y: this.spot.y + 62 };
        const v = Golpe.mkVeh(c.k, s.x, s.y, 0, { isCivilTraffic: false, owned: true, sprite: c.s, hp: c.mhp, maxHp: c.mhp, repainted: c.rp, armored: c.arm, mej: c.mj, id: 'gar_' + Date.now() });
        G.vehicles.push(v); this.cars.splice(i, 1); G.enterVehicleSuccess(v); showToast(`🚗 Sacas el ${VEHICLES[c.k].name}, como nuevo`);
      },
      renderGround(ctx) {
        const G = Game, s = this.spot;
        if (V7I.ok('garaje')) { ctx.drawImage(V7I.garaje, s.x - 34, s.y - 30, 68, 60); }
        else { ctx.fillStyle = '#1c1917'; ctx.fillRect(s.x - 30, s.y - 34, 60, 22); ctx.fillStyle = '#44403c'; for (let i = 0; i < 4; i++) ctx.fillRect(s.x - 28, s.y - 32 + i * 5, 56, 3); ctx.fillStyle = 'rgba(74,222,128,0.14)'; ctx.fillRect(s.x - 30, s.y - 12, 60, 80); ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]); ctx.strokeRect(s.x - 30, s.y - 12, 60, 80); ctx.setLineDash([]); }
        ctx.font = 'bold 10px "Share Tech Mono", monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#4ade80'; ctx.fillText(`🅿️ GARAJE ${this.cars.length}/${this.MAX}`, s.x, s.y - 38);
        const pu = (G.tick * 1.6) % 1; ctx.fillStyle = `rgba(74,222,128,${0.7 - pu * 0.6})`; ctx.beginPath(); ctx.moveTo(s.x, s.y + 20 - pu * 18); ctx.lineTo(s.x - 9, s.y + 34 - pu * 18); ctx.lineTo(s.x + 9, s.y + 34 - pu * 18); ctx.closePath(); ctx.fill();
      }
    };

    /* ---------- INTERIORES ---------- */
    const Interior = {
      on: false, b: null, room: null, P: { x: 0, y: 0, angle: -Math.PI / 2, walkPhase: 0 }, seen: false, t: 0, npcs: [], cdT: 0, W: 560, H: 330,
      C: { barra: '#7c4a21', mesa: '#5b3a1e', billar: '#166534', maq: '#7e22ce', cama: '#b45309', arm: '#57534e', mostr: '#6b4a2a', caja: '#374151', estante: '#44403c', escen: '#9d174d', butacas: '#7f1d1d', pantalla: '#e5e7eb', celda: '#1f2937', puesto: '#b45309', planta: '#166534', radio: '#92400e', sofa: '#7c2d12', vitrina: '#0e7490' },
      // [tipo, x, y, w, h, icono, etiqueta, acción]
      defs() {
        const G = Game, P = G.player, me = this, pay = (n, fn, no) => () => { if (P.pelas < n) return showToast(no || `Te faltan ${n - P.pelas} PTA`); P.pelas -= n; AudioEngine.playCash(); fn(); G.updateHud(); };
        const heal = (n) => { P.hp = Math.min(P.maxHp, P.hp + n); }, bet = (t, n, l) => () => playBet(t, n, l);
        const heist = (b) => () => { V7.passthru = true; me.leave(true); try { G.enterBuilding(b, true); } finally { V7.passthru = false; } };
        const cool = (n, txt) => { if (me.seen) return showToast('👮 Te han visto entrar: mientras estén fuera, no se enfría nada'); P.calenton = Math.max(0, P.calenton - n); showToast(txt); };
        return {
          safehouse: { name: 'PISO FRANCO', floor: 'madera', it: [['cama', 30, 30, 110, 70, '🛏', 'DESCANSAR', () => doRest()], ['arm', 180, 24, 90, 34, '🚪', 'BANDA', () => openSafehouseModal()], ['radio', 300, 26, 40, 30, '📻', 'RADIO', () => { AudioEngine.cycleRadio(); showToast('📻 ' + AudioEngine.stations[AudioEngine.stationIdx]); }], ['sofa', 380, 150, 120, 50, '🛋', 'ÁLBUM', () => V6.openAlbum()], ['mesa', 80, 190, 80, 60, '💾', 'GUARDAR', () => { G.saveGame(false); showToast('💾 Partida guardada'); }], ['estante', 420, 24, 110, 30, '🅿️', 'GARAJE', () => Garaje.modal()]], npc: [] },
          billar: { name: 'BILLARES EL RECREO', floor: 'verde', it: [['billar', 70, 60, 150, 84, '🎱', 'BILLAR', () => openGamesModal('billar')], ['billar', 330, 60, 150, 84, '🎱', 'BILLAR', () => openGamesModal('billar')], ['maq', 500, 180, 40, 40, '🎯', 'DARDOS', bet('darts', 50, 'DARDOS')], ['barra', 30, 230, 200, 36, '💪', 'ENTRENAR', () => openBillarModal()]], npc: [[250, 120], [140, 200], [430, 190]] },
          corrupt_bar: { name: 'BAR EL CHATO', floor: 'damero', it: [['barra', 30, 26, 300, 40, '🍺', 'CAÑA 30 PTA', pay(30, () => { heal(12); showToast('🍺 Una caña bien tirada: +12 salud'); })], ['mesa', 420, 60, 80, 60, '🕵️', 'VARGAS', () => openCorruptBarModal()], ['maq', 500, 200, 40, 46, '🎰', 'TRAGAPERRAS', bet('slots', 20, 'TRAGAPERRAS')], ['mesa', 120, 170, 80, 60, '💪', 'PULSO', bet('pulso', 50, 'PULSO con el camionero')], ['radio', 20, 200, 36, 46, '🎶', 'GRAMOLA', () => { me.music = !me.music; showToast(me.music ? '🎶 Suena una rumba en la gramola' : '🎶 Gramola apagada'); }]], npc: [[100, 90], [220, 90], [290, 200], [400, 230]] },
          tienda: { name: 'TRASTIENDA', floor: 'cemento', it: [['mostr', 150, 40, 260, 40, '🛒', 'COMPRAR', () => openShopModal()], ['estante', 30, 40, 100, 36, '🔧', '', null], ['estante', 430, 40, 100, 36, '📦', '', null], ['estante', 200, 170, 160, 34, '🧰', '', null]], npc: [[280, 24]] },
          market: { name: 'COMPRA Y VENTA', floor: 'madera', it: [['mostr', 150, 40, 260, 40, '⚖️', 'NEGOCIAR', () => openMarketModal()], ['vitrina', 40, 140, 130, 40, '⌚', '', null], ['vitrina', 390, 140, 130, 40, '📻', '', null], ['estante', 220, 200, 120, 34, '🎸', '', null]], npc: [[280, 24]] },
          pharmacy: { name: 'FARMACIA', floor: 'damero', it: [['mostr', 150, 60, 260, 40, '💊', 'MOSTRADOR', () => openModal('💊 ' + me.b.name, `<div style="display:flex;gap:10px;align-items:center"><img src="assets/story25d/r_mancebo.webp" style="width:84px;height:84px;border-radius:8px;border:2px solid #10b981;object-fit:cover"><p style="margin:0">El mancebo te mira por encima de las gafas. Puedes comprar como un vecino más… o no.</p></div>`, `<button class="btn-84 btn-green" onclick="Interior.buy('botiquin',90)">🩹 Botiquín · 90 PTA</button> <button class="btn-84 btn-amber" onclick="closeModal();Interior.run(0)">💰 ATRACAR LA FARMACIA</button> <button class="btn-84 btn-blue" onclick="closeModal()">Nada</button>`)], ['estante', 30, 24, 100, 30, '🧴', '', null], ['estante', 430, 24, 100, 30, '🧪', '', null], ['estante', 30, 210, 110, 30, '🩺', '', null]], npc: [[280, 40]], heist: true },
          bank: { name: 'OFICINA', floor: 'marmol', it: [['mostr', 60, 70, 300, 36, '🏦', 'VENTANILLA', () => openModal('🏦 ' + me.b.name, `<p style="margin:0">Dos empleados, un guardia medio dormido y, al fondo, la cámara acorazada. ${me.b.cooldown > 0 ? 'Hoy la caja está vacía.' : 'Si vas a hacerlo, que sea rápido.'}</p>`, `<button class="btn-84 btn-amber" onclick="closeModal();Interior.run(0)">💰 REVENTAR LA CAJA FUERTE</button> <button class="btn-84 btn-blue" onclick="closeModal()">Solo miraba</button>`)], ['caja', 430, 30, 90, 80, '🔐', 'CÁMARA', null], ['planta', 30, 250, 30, 30, '🪴', '', null], ['sofa', 380, 230, 130, 40, '🛋', '', null]], npc: [[140, 50], [260, 50], [470, 180]], heist: true },
          arcade: { name: 'RECREATIVOS NEVADA', floor: 'moqueta', it: [['maq', 40, 30, 40, 46, '🕹', 'MARCIANOS', pay(25, () => { const w = Math.random() < 0.35; if (w) { G.addScore(120, 'RÉCORD EN LA MÁQUINA', '#e879f9'); } showToast(w ? '🕹 ¡Nuevo récord! Tus iniciales quedan en la máquina' : '🕹 GAME OVER. Inserte moneda'); })], ['maq', 110, 30, 40, 46, '🎰', 'TRAGAPERRAS', bet('slots', 20, 'TRAGAPERRAS')], ['maq', 180, 30, 40, 46, '🎯', 'DARDOS', bet('darts', 50, 'DARDOS')], ['billar', 320, 150, 150, 84, '🎱', 'BILLAR', () => openGamesModal('billar')], ['mostr', 400, 30, 130, 34, '🥤', 'REFRESCO 20 PTA', pay(20, () => { heal(8); showToast('🥤 Un refresco de cola: +8 salud'); })], ['mesa', 60, 190, 80, 60, '💪', 'PULSO', bet('pulso', 50, 'PULSO')]], npc: [[130, 110], [250, 200], [470, 110]] },
          cabaret: { name: 'CABARET LA GATA NEGRA', floor: 'moqueta', it: [['escen', 150, 20, 260, 70, '💃', 'VER EL NÚMERO 100 PTA', pay(100, () => { heal(40); G.clock += 20; cool(1, '💃 Qué arte. Sales como nuevo, y nadie te ha visto la cara (−1 búsqueda)'); })], ['barra', 24, 236, 150, 44, '🍸', 'CUBALIBRE 60 PTA', pay(60, () => { heal(18); showToast('🍸 Cubalibre cargado: +18 salud'); })], ['maq', 500, 150, 40, 46, '🎰', 'TRAGAPERRAS', bet('slots', 100, 'TRAGAPERRAS')], ['mesa', 190, 170, 60, 50, '🕯', '', null], ['mesa', 320, 170, 60, 50, '🕯', '', null], ['mesa', 420, 240, 60, 50, '🤫', 'RUMORES 50 PTA', pay(50, () => showToast(['🤫 "El furgón de la Caja cambia de ruta los lunes."', '🤫 "A Vargas le sudan las manos cuando oye hablar de unas libretas."', '🤫 "En el Port, la Aduana guarda más de lo que declara."', '🤫 "Los de Bellvitge no te tocan si tú no les tocas."'][(Math.random() * 4) | 0]))]], npc: [[280, 55], [220, 230], [350, 230], [90, 200]] },
          pension: { name: 'PENSIÓN LOLA', floor: 'madera', it: [['mostr', 180, 40, 200, 36, '🛎', 'HABITACIÓN 150 PTA', pay(150, () => { if (me.seen) { P.pelas += 150; return showToast('👮 "Con los grises en la puerta, aquí no te quedas." Te devuelve el dinero'); } heal(999); P.calenton = 0; G.clock += 90; Cine.fade = 1.2; G.vehicles.forEach(c => { if (c.isPoliceAI) c.gone = true; }); G.saveGame(true); showToast('🛏 Duermes del tirón. Al despertar nadie te busca. Partida guardada'); })], ['cama', 30, 180, 100, 64, '🛏', '', null], ['cama', 430, 180, 100, 64, '🛏', '', null], ['planta', 30, 30, 30, 30, '🪴', '', null], ['radio', 480, 34, 40, 30, '📻', '', null]], npc: [[280, 24]] },
          comisaria: { name: 'COMISARÍA', floor: 'damero', it: [['mostr', 150, 60, 260, 36, '👮', 'VENTANILLA', () => { const lv = Math.ceil(P.calenton), cost = 350 * Math.max(1, lv) + Math.round(Fama.v) * 6; openModal('👮 COMISARÍA DE DISTRITO', `<p style="margin:0 0 6px">El sargento de guardia ni levanta la vista. <i>"¿Viene a pagar una multa… o a que se pierda un papel?"</i></p><p style="margin:0;color:#a8a29e;font-size:12px">Ficha: ${Fama.names[Fama.stars()]} · búsqueda ${lv}</p>`, `<button class="btn-84 btn-amber" onclick="Interior.soborno(${cost})">✉️ Sobre para el sargento · ${v5fmt(cost)} PTA (búsqueda a cero)</button> <button class="btn-84 btn-blue" onclick="closeModal()">Me he equivocado de puerta</button>`); }], ['celda', 30, 180, 120, 110, '⛓', 'CALABOZO', null], ['mesa', 400, 190, 100, 60, '📁', '', null], ['estante', 460, 24, 80, 28, '🗄', '', null]], npc: [[280, 40], [450, 170]] },
          cine: { name: 'CINE AVENIDA', floor: 'moqueta', it: [['pantalla', 120, -40, 320, 20, '🎬', '', null], ['butacas', 120, 90, 320, 36, '🎟', 'VER LA PELÍCULA 80 PTA', pay(80, () => { heal(20); G.clock += 60; Cine.fade = 1.2; cool(2, '🎬 Dos horas a oscuras. Cuando sales, la calle se ha olvidado de ti (−2 búsqueda)'); })], ['butacas', 120, 150, 320, 36, '', '', null], ['butacas', 120, 210, 320, 36, '', '', null], ['mostr', 20, 230, 70, 60, '🍿', 'PALOMITAS 25 PTA', pay(25, () => { heal(8); showToast('🍿 +8 salud'); })]], npc: [[200, 132], [330, 192]] },
          mercado: { name: 'MERCAT DEL SUD', floor: 'damero', it: [['puesto', 40, 40, 120, 50, '🍊', 'FRUTA 25 PTA', pay(25, () => { heal(15); showToast('🍊 Naranjas de Valencia: +15 salud'); })], ['puesto', 220, 40, 120, 50, '🥖', 'BOCATA 60 PTA', pay(60, () => { heal(40); showToast('🥖 Bocata de tortilla: +40 salud'); })], ['puesto', 400, 40, 120, 50, '🐟', '', null], ['puesto', 40, 190, 120, 50, '🧀', '', null], ['puesto', 400, 190, 120, 50, '🧄', 'COTILLEOS', () => showToast(['👵 "Dicen que anoche volvieron a oírse tiros en la plaza."', '👵 "El de los billares ya no fía a nadie."', '👵 "Mi nieto dice que te ha visto en El Suceso, hijo."'][(Math.random() * 3) | 0])]], npc: [[100, 30], [280, 30], [460, 30], [280, 150], [200, 230]] },
          lonja: { name: 'LONJA DEL PEIX', floor: 'cemento', it: [['puesto', 60, 50, 180, 50, '🐟', 'PESCAÍTO 50 PTA', pay(50, () => { heal(35); showToast('🐟 Pescaíto frito y un vaso de vino: +35 salud'); })], ['puesto', 320, 50, 180, 50, '🦐', '', null], ['estante', 60, 200, 70, 60, '🧊', '', null], ['estante', 430, 200, 70, 60, '🧊', '', null]], npc: [[150, 40], [410, 40], [280, 200]] }
        };
      },
      buy(k, p) { const P = Game.player; if (P.pelas < p) return showToast(`Te faltan ${p - P.pelas} PTA`); if ((P.inv[k] || 0) >= 5) return showToast('No te caben más'); P.pelas -= p; P.inv[k] = (P.inv[k] || 0) + 1; AudioEngine.playCash(); Game.updateHud(); showToast('🩹 Botiquín comprado'); },
      run(i) { const G = Game, b = this.b; V7.passthru = true; this.leave(true); try { G.enterBuilding(b, true); } finally { V7.passthru = false; } },
      soborno(cost) { const G = Game, P = G.player; if (P.pelas < cost) return showToast(`Te faltan ${v5fmt(cost - P.pelas)} PTA para el sobre`); P.pelas -= cost; P.calenton = 0; G.vehicles.forEach(c => { if (c.isPoliceAI) c.gone = true; }); closeModal(); AudioEngine.playCash(); G.updateHud(); showToast('✉️ "Aquí no ha pasado nada." Búsqueda a cero'); },
      enter(b) {
        const G = Game, P = G.player, d = this.defs()[b.type]; if (!d) return false; Int9.extra(d, b.type);
        if (b.type === 'comisaria' && P.calenton >= 4) { showToast('🚓 Entrar ahí con esa búsqueda es entregarte. Mejor no'); return true; }
        this.on = true; this.b = b; this.room = d; this.t = 0; this.music = b.type === 'cabaret';   // el bar El Chato ya no tiene música de guitarra
        this.seen = P.calenton >= 1 && Garaje.seen(P.x, P.y, 300);
        this.P = { x: this.W / 2, y: this.H - 30, angle: -Math.PI / 2, walkPhase: 0, vx: 0, vy: 0 };
        d.it.forEach(it => { const spr = V7I.ok('mueble_' + it[0]) ? V7I['mueble_' + it[0]] : null; if (!spr || it[4] > it[3] * 1.3) return; const th = it[3] / (spr.naturalWidth / spr.naturalHeight); if (th > it[4]) it[4] = Math.min(th, it[4] * 2.2, this.H - it[2] - 60); });
        { const p = this.P; if (this.solid(p.x, p.y, 9)) { let f = null; for (let r = 8; r < 260 && !f; r += 8) for (const [dx, dy] of [[r, 0], [-r, 0], [0, -r], [r, -r], [-r, -r]]) if (!this.solid(p.x + dx, p.y + dy, 9)) { f = [p.x + dx, p.y + dy]; break; } if (f) { p.x = f[0]; p.y = f[1]; } } }
        this.npcs = (d.npc || []).map(([x, y], i) => ({ x, y, angle: Math.PI / 2 + (i % 3 - 1) * 0.6, walkPhase: 0, role: ['civil', 'civil', 'quinqui', 'civil'][i % 4], ph: i * 1.7 }));
        Cine.fade = 0.8; AudioEngine.playOneShot(520, 'triangle', 0.08, 0.05, 380); AudioEngine.updateSiren(false);
        if (this.seen) showToast('👮 Te han visto entrar: te esperan fuera'); else if (P.calenton >= 1) showToast('🤫 Nadie te ha visto entrar. Aquí dentro se van olvidando de ti');
        G.stat('interiores'); return true;
      },
      leave(silent) {
        const G = Game, b = this.b; this.on = false; if (!b) return;
        G.player.x = b.doorX; G.player.y = b.doorY + 4; G.player.vx = G.player.vy = 0; const s = Libre.spot(G.player.x, G.player.y, 12); if (s) { G.player.x = s.x; G.player.y = s.y; }
        G.camera.x = G.player.x; G.camera.y = G.player.y; if (!silent) { Cine.fade = 0.6; AudioEngine.playOneShot(380, 'triangle', 0.08, 0.05, 520); }
      },
      hot() { const p = this.P; let best = null, bd = 1e9; this.room.it.forEach(it => { if (!it[7]) return; const cx = Math.max(it[1], Math.min(p.x, it[1] + it[3])), cy = Math.max(it[2], Math.min(p.y, it[2] + it[4])), d = Math.hypot(p.x - cx, p.y - cy); if (d < 34 && d < bd) { bd = d; best = it; } }); return best; },
      atDoor() { return this.P.y > this.H - 22 && Math.abs(this.P.x - this.W / 2) < 46; },
      context() { const h = this.hot(); if (h) return { type: 'v5', icon: h[5] || '❔', label: (h[6] || 'USAR').split(' ').slice(0, 2).join('\n'), border: '#fbbf24', bg: 'rgba(120,53,15,0.92)' }; if (this.atDoor()) return { type: 'exit', icon: '🚪', label: 'SALIR', border: '#4ade80', bg: 'rgba(20,83,45,0.9)' }; return { type: 'none', icon: '👀', label: 'MIRAR', border: '#78716c', bg: 'rgba(28,25,23,0.82)' }; },
      act() { if (MG.active) return; const h = this.hot(); if (h) { h[7](); return; } if (this.atDoor()) this.leave(); },
      solid(x, y, r) { if (x < r + 8 || x > this.W - r - 8 || y < r + 8 || y > this.H - r - 4) return true; return this.room.it.some(it => x + r > it[1] && x - r < it[1] + it[3] && y + r > it[2] && y - r < it[2] + it[4]); },
      update(dt) {
        const G = Game, P = G.player, p = this.P; this.t += dt; G.tick += dt; G.clock += dt; G.updateEnvironment(dt);
        let dx = TouchInput.dx, dy = TouchInput.dy; const K = G.keys;
        if (K['KeyW'] || K['ArrowUp']) dy -= 1; if (K['KeyS'] || K['ArrowDown']) dy += 1; if (K['KeyA'] || K['ArrowLeft']) dx -= 1; if (K['KeyD'] || K['ArrowRight']) dx += 1;
        const m = Math.hypot(dx, dy);
        if (m > 0.08) { const k = Math.min(1, m) / m, sp = 105; p.vx += (dx * k * sp - p.vx) * Math.min(1, dt * 14); p.vy += (dy * k * sp - p.vy) * Math.min(1, dt * 14); p.angle = Math.atan2(dy, dx); p.walkPhase += dt * 7; p.mv = true; } else { p.vx *= Math.pow(0.001, dt); p.vy *= Math.pow(0.001, dt); p.mv = false; }
        const nx = p.x + p.vx * dt, ny = p.y + p.vy * dt; if (!this.solid(nx, p.y, 9)) p.x = nx; if (!this.solid(p.x, ny, 9)) p.y = ny;
        if (this.atDoor() && p.vy > 30 && p.y > this.H - 17) { this.leave(); return; }
        if (!this.seen && P.calenton > 0) P.calenton = Math.max(0, P.calenton - dt * 0.11);
        if (!this.seen && P.calenton < 1) G.vehicles.forEach(c => { if (c.isPoliceAI) c.lostT = 99; });
        if (P.hp < P.maxHp && P.calenton < 1) P.hp = Math.min(P.maxHp, P.hp + dt * 1.5);
        this.cdT -= dt; if (this.cdT <= 0) { this.cdT = 0.2; G.buildings.forEach(b => { if (b.cooldown > 0) b.cooldown = Math.max(0, b.cooldown - 0.2); }); }
        TouchInput.updateSmartButton(this.context()); G.updateHud();
      },
      floor(ctx, kind, W, H) {
        const key = 'suelo_' + kind;
        if (V7I.ok(key)) { this.pat = this.pat || {}; ctx.fillStyle = this.pat[key] || (this.pat[key] = ctx.createPattern(V7I[key], 'repeat')); ctx.save(); ctx.scale(0.42, 0.42); ctx.fillRect(0, 0, W / 0.42 + 2, H / 0.42 + 2); ctx.restore(); return; }
        const pal = { madera: ['#6b4423', '#5c3a1e'], damero: ['#d6d3d1', '#44403c'], verde: ['#1f3d2b', '#1a3324'], cemento: ['#57534e', '#4b4743'], marmol: ['#e7e5e4', '#d6d3d1'], moqueta: ['#4a1d3a', '#421a34'] }[kind] || ['#57534e', '#4b4743'];
        if (kind === 'madera') { for (let y = 0; y < H; y += 16) { ctx.fillStyle = pal[(y / 16) & 1]; ctx.fillRect(0, y, W, 16); ctx.fillStyle = 'rgba(0,0,0,.18)'; for (let x = ((y / 16) % 2) * 40; x < W; x += 80) ctx.fillRect(x, y, 1.5, 16); } }
        else { const s = kind === 'marmol' ? 40 : 28; for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s) { ctx.fillStyle = pal[((x / s) + (y / s)) & 1]; ctx.fillRect(x, y, s, s); } }
      },
      render() {
        const G = Game, ctx = G.ctx, w = G.canvas.width, h = G.canvas.height, W = this.W, H = this.H, d = this.room, p = this.P;
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#08070a'; ctx.fillRect(0, 0, w, h);
        const zFit = Math.min(w / (W + 70), (h - 120) / (H + 90)), entera = h >= 560 && w > h, zf = this.b && this.b.type === 'corrupt_bar' ? 1.45 : 1.8, z = entera ? Math.min(w / (W + 28), h / (H + 114)) : zFit * zf;   // en PC se ve la sala entera, con su pared
        let ox = (w - W * z) / 2, oy = (h - H * z) / 2;
        {   // camara mas cerca: sigue al jugador sin salirse de la sala
          const tx = w / 2 - p.x * z, ty = h / 2 + 24 - p.y * z;
          if (W * z > w - 20) { const lo = w - (W + 14) * z, hi = 14 * z; ox = Math.min(hi, Math.max(lo, tx)); }
          if (H * z > h - 130) { const lo = h - (H + 14) * z, hi = 100 * z; oy = Math.min(hi, Math.max(lo, ty)); }
          if (this.cox === undefined || this.t < 0.05) { this.cox = ox; this.coy = oy; } else { const k = Math.min(1, (G.dt || 1 / 60) * 8); this.cox += (ox - this.cox) * k; this.coy += (oy - this.coy) * k; }
          ox = this.cox; oy = this.coy;
        }
        if (entera) { ox = Math.max(14 * z, w - (W + 14) * z - Math.max(0, (w - (W + 28) * z) / 2 - 150)); oy = 100 * z; }   // hacia la derecha: el HUD no tapa la pared
        ctx.save(); ctx.translate(ox, oy); ctx.scale(z, z); ctx.imageSmoothingEnabled = true;
        ctx.fillStyle = '#1c1917'; ctx.fillRect(-14, -100, W + 28, H + 114);
        const bg = V7I.ok('int_' + this.b.type) ? V7I['int_' + this.b.type] : null;
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); if (!Int9.floor(ctx, d.floor, W, H)) this.floor(ctx, d.floor, W, H); ctx.restore();
        // paredes
        ctx.fillStyle = this.b.wall || '#3f3f46'; ctx.fillRect(-14, -30, W + 28, 30); ctx.fillRect(-14, 0, 14, H + 14); ctx.fillRect(W, 0, 14, H + 14); ctx.fillRect(-14, H, W / 2 - 34, 14); ctx.fillRect(W / 2 + 48, H, W / 2 - 34, 14);
        ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fillRect(-14, -6, W + 28, 6); Int9.wall(ctx, this.b.type, W, H);
        { const pu = 0.5 + 0.5 * Math.sin(G.tick * 4), dg = ctx.createLinearGradient(0, H - 26, 0, H + 14); dg.addColorStop(0, 'rgba(74,222,128,0)'); dg.addColorStop(1, `rgba(74,222,128,${0.22 + pu * 0.18})`); ctx.fillStyle = dg; ctx.fillRect(W / 2 - 34, H - 26, 82, 40); ctx.textAlign = 'center'; }   // felpudo de luz en la puerta
        ctx.fillStyle = this.b.neonColor || '#fbbf24'; ctx.font = 'bold 15px "Chakra Petch", sans-serif'; ctx.shadowColor = this.b.neonColor || '#fbbf24'; ctx.shadowBlur = 10; ctx.shadowBlur = 0;
        const hot = this.hot();
        d.it.forEach(it => {
          const [k, x, y, iw, ih, ic, lab] = it, s9 = Int9.sprite(k, it, this.b.type), spr = s9 ? null : (V7I.ok('mueble_' + k) ? V7I['mueble_' + k] : null);
          if (!spr && !s9) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x + 4, y + 5, iw, ih); }
          if (s9) Int9.drawItem(ctx, it, s9);
          else if (spr) {
            const vert = ih > iw * 1.3, bw = vert ? ih : iw, bh = vert ? iw : ih, ar = (spr.naturalWidth / spr.naturalHeight) / (bw / bh);
            let dw = bw, dh = bh; if (ar > 1.5) dh = bw / (spr.naturalWidth / spr.naturalHeight); else if (ar < 0.66) dw = bh * (spr.naturalWidth / spr.naturalHeight);
            ctx.save(); ctx.translate(x + iw / 2, y + ih / 2); if (vert) ctx.rotate(Math.PI / 2); ctx.drawImage(spr, -dw / 2, -dh / 2, dw, dh); ctx.restore();
          } else {
            ctx.fillStyle = this.C[k] || '#57534e'; ctx.fillRect(x, y, iw, ih); ctx.fillStyle = 'rgba(255,255,255,.13)'; ctx.fillRect(x, y, iw, 5); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x, y + ih - 5, iw, 5); ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, iw, ih);
            if (k === 'billar') { ctx.fillStyle = '#22c55e'; ctx.fillRect(x + 8, y + 8, iw - 16, ih - 16); ctx.fillStyle = '#111'; [[8, 8], [iw / 2, 6], [iw - 8, 8], [8, ih - 8], [iw / 2, ih - 6], [iw - 8, ih - 8]].forEach(q => { ctx.beginPath(); ctx.arc(x + q[0], y + q[1], 4, 0, 7); ctx.fill(); }); }
            if (k === 'butacas') { ctx.fillStyle = '#450a0a'; for (let bx = x + 6; bx < x + iw - 14; bx += 22) ctx.fillRect(bx, y + 6, 16, ih - 12); }
            if (k === 'pantalla') { ctx.fillStyle = `rgba(200,220,255,${0.6 + 0.3 * Math.sin(G.tick * 9)})`; ctx.fillRect(x + 3, y + 3, iw - 6, ih - 6); }
            if (k === 'celda') { ctx.strokeStyle = '#9ca3af'; ctx.lineWidth = 2; for (let bx = x + 8; bx < x + iw; bx += 12) { ctx.beginPath(); ctx.moveTo(bx, y); ctx.lineTo(bx, y + ih); ctx.stroke(); } }
            if (k === 'escen') { ctx.fillStyle = `rgba(255,200,120,${0.2 + 0.15 * Math.sin(G.tick * 4)})`; ctx.beginPath(); ctx.ellipse(x + iw / 2, y + ih / 2, iw * 0.3, ih * 0.4, 0, 0, 7); ctx.fill(); }
            if (k === 'maq') { ctx.fillStyle = ['#f0abfc', '#67e8f9', '#fde047'][Math.floor(G.tick * 3 + x) % 3]; ctx.fillRect(x + 6, y + 6, iw - 12, ih * 0.4); }
          }
          if (ic && !spr && !s9) { ctx.font = `${Math.min(24, ih * 0.55)}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText(ic, x + iw / 2, y + ih / 2 + Math.min(8, ih * 0.2)); }
          if (it === hot) { ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 4]); ctx.lineDashOffset = -G.tick * 16; ctx.strokeRect(x - 3, y - 3, iw + 6, ih + 6); ctx.setLineDash([]); }
          else if (it[7] && lab) { ctx.fillStyle = `rgba(251,191,36,${0.5 + 0.4 * Math.sin(G.tick * 4 + x)})`; ctx.beginPath(); ctx.arc(x + iw - 4, y + 4, 4, 0, 7); ctx.fill(); }
        });
        // gente
        this.npcs.forEach(n => { const tex = SpriteAtlas.tex[`char_${n.role}_0`]; n.angle += Math.sin(G.tick * 0.7 + n.ph) * 0.004; ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(n.x + 2, n.y + 5, 10, 6, 0, 0, 7); ctx.fill(); if (CharArt.drawNPC(ctx, n, false, n.role)) {} else if (tex) drawPerson(ctx, tex, n, false); else { ctx.fillStyle = '#a8a29e'; ctx.beginPath(); ctx.arc(n.x, n.y, 8, 0, 7); ctx.fill(); } });
        if (this.b.type === 'corrupt_bar') CharArt.drawStory(ctx, 'vargas', 512, 104, Object.assign(this._vg || (this._vg = {}), { angle: Math.atan2(this.P.y - 104, this.P.x - 512) }));
        if (this.b.type === 'pharmacy') CharArt.drawStory(ctx, 'mancebo', 432, 128, Object.assign(this._mb || (this._mb = {}), { angle: Math.atan2(this.P.y - 128, this.P.x - 432) }));
        const ptex = SpriteAtlas.tex.char_quinqui_0; ctx.fillStyle = 'rgba(0,0,0,.34)'; ctx.beginPath(); ctx.ellipse(p.x + 3, p.y + 6, 11, 7, 0, 0, 7); ctx.fill();
        if (CharArt.drawCrew(ctx, CharArt.crewIdOf(G.player.charIdx), p)) {} else if (ptex) drawPerson(ctx, ptex, p, p.mv); else { ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(p.x, p.y, 8, 0, 7); ctx.fill(); }
        Int9.front(ctx, this); Int9.decor(ctx, this);
        if (this.b.type === 'cabaret') { const bx = 280 + Math.sin(G.tick * 1.4) * 70; if (V6I.ok('toni')) v6bill(ctx, 'toni', bx, 78, Math.cos(G.tick * 1.4) < 0, Math.abs(Math.sin(G.tick * 6)) * -3 - 0.01, 40, Object.assign(this._toni || (this._toni = {}), { angle: Math.cos(G.tick * 1.4) < 0 ? Math.PI : 0 })); }
        if (hot && hot[6]) { ctx.font = 'bold 11px "Share Tech Mono", monospace'; ctx.textAlign = 'center'; const tw = ctx.measureText(hot[6]).width + 12, tx = Math.max(tw / 2, Math.min(W - tw / 2, hot[1] + hot[3] / 2)), ty = hot[2] - 10 < 8 ? hot[2] + hot[4] + 18 : hot[2] - 8; ctx.fillStyle = 'rgba(12,10,9,.9)'; ctx.fillRect(tx - tw / 2, ty - 12, tw, 16); ctx.fillStyle = '#fde68a'; ctx.fillText(hot[6], tx, ty); }
        // luz cálida
        const lg = ctx.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, W * 0.75); lg.addColorStop(0, 'rgba(255,200,120,0.06)'); lg.addColorStop(1, 'rgba(0,0,10,0.5)'); ctx.fillStyle = lg; ctx.fillRect(-14, -100, W + 28, H + 114);
        ctx.restore();
        // rótulo inferior: nombre del local al entrar y, si procede, el estado de la búsqueda
        const aviso = this.seen ? '👮 Te han visto entrar: te esperan fuera' : G.player.calenton >= 0.05 ? '🤫 Aquí dentro la búsqueda se enfría' : this.atDoor() ? 'SALIR A LA CALLE ▼' : this.t < 5 ? (this.b.name || d.name) : '';
        if (aviso) {
          const fs = Math.max(13, Math.min(18, h / 42)); ctx.font = `bold ${fs}px "Chakra Petch", sans-serif`; ctx.textAlign = 'center'; const tw = ctx.measureText(aviso).width + 28;
          // en PC va en la columna libre de la izquierda; en móvil, justo bajo la sala (o al pie si la sala llega abajo)
          const cx = entera ? Math.max(tw / 2 + 10, ox / 2 - 7 * z) : h > w ? tw / 2 + 12 : w / 2, by = entera ? h - 34 : Math.min(h - 26, oy + (H + 14) * z + fs * 1.7);
          ctx.fillStyle = 'rgba(12,10,9,.86)'; ctx.fillRect(cx - tw / 2, by - fs, tw, fs * 1.75); ctx.fillStyle = this.b.neonColor || '#fbbf24'; ctx.fillRect(cx - tw / 2, by - fs, 3, fs * 1.75);
          ctx.fillStyle = this.seen ? '#fca5a5' : '#fde68a'; ctx.fillText(aviso, cx, by + fs * 0.22);
        }
        Cine.draw(ctx, w, h);
      }
    };

    /* ---------- TALLER / DESGUACE (sin interior: se entra con el coche) ---------- */
    const Taller = {
      near() { const G = Game, P = G.player; let b = null, bd = 150; G.vehicles.forEach(v => { if (v.isPoliceAI || v.isGolpe || v.vargas || v.isCivilTraffic) return; const d = Math.hypot(v.x - P.x, v.y - P.y); if (d < bd) { bd = d; b = v; } }); return b; },
      modal() {
        const v = this.near(), n = v ? VEHICLES[v.specKey].name : null;
        openModal('🔩 DESGUACE EL CHATARRERO', v ? `<p style="margin:0">Tienes el <b>${n}</b> en la puerta (${Math.round(100 * v.hp / v.maxHp)}% de chapa${v.armored ? ', blindado' : ''}).</p>${Mejoras.html(v, 't')}` : '<p style="margin:0">Deja un coche aparcado junto a la puerta y vuelve a entrar.</p>',
          v ? `<button class="btn-84 btn-green" onclick="Taller.do('rep')">🔧 Reparar · 200 PTA</button> <button class="btn-84 btn-amber" onclick="Taller.do('arm')">🛡 Blindaje (+60% chapa) · 700 PTA</button> <button class="btn-84 btn-blue" onclick="Taller.do('mat')">🪪 Matrícula falsa (−1 búsqueda, coche tuyo) · 400 PTA</button> <button class="btn-84" onclick="closeModal()">Cerrar</button>` : `<button class="btn-84 btn-amber" onclick="closeModal()">Vale</button>`);
      },
      do(k) {
        const G = Game, P = G.player, v = this.near(), cost = { rep: 200, arm: 700, mat: 400 }[k]; if (!v) return closeModal();
        if (P.pelas < cost) return showToast(`Te faltan ${cost - P.pelas} PTA`);
        if (k === 'arm' && v.armored) return showToast('Ya está blindado');
        P.pelas -= cost; AudioEngine.playCash();
        if (k === 'rep') { v.hp = v.maxHp; showToast('🔧 Como recién salido de fábrica'); }
        if (k === 'arm') { v.armored = true; v.maxHp = Math.round(v.maxHp * 1.6); v.hp = v.maxHp; showToast('🛡 Chapa reforzada: aguanta mucho más'); }
        if (k === 'mat') { v.owned = true; v.repainted = true; if (!Garaje.seen(P.x, P.y, 300)) P.calenton = Math.max(0, P.calenton - 1); showToast('🪪 Papeles nuevos. Ese coche ya es tuyo'); }
        G.updateHud(); this.modal();
      }
    };

    /* ---------- BARCELONA VIVA: palomas, perros, músicos, puestos, bancos, niños y el taxi ---------- */
    const Vivo = {
      built: false, flocks: [], dogs: [], busk: [], carts: [], benches: [], ball: null, kids: [], sit: null, buskNear: 0, job: null, jobT: 0, btn: null, crash: 0, hornT: 60,
      build() {
        const G = Game; this.built = true; let seed = 84; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
        const at = (x, y, r) => v6spot(x, y, r || 22);
        [[700, 700], [1180, 1130], [1660, 700], [700, 2060], [1180, 2560], [1660, 3040], [700, 3040], [2200, 1560], [1180, 180]].forEach(([x, y], i) => { const s = at(x, y, 30); this.flocks.push({ x: s.x, y: s.y, t: 0, gull: s.y > 3000, b: Array.from({ length: 6 + (i % 4) }, () => ({ dx: (rnd() - 0.5) * 50, dy: (rnd() - 0.5) * 36, a: rnd() * 6.28, fx: 0, fy: 0, fl: 0 })) }); });
        [[520, 900], [1500, 1560], [900, 2700], [1900, 3300], [1300, 400]].forEach(([x, y], i) => { const s = at(x, y); this.dogs.push({ x: s.x, y: s.y, hx: s.x, hy: s.y, a: rnd() * 6.28, t: rnd() * 3, col: ['#a16207', '#57534e', '#e7e5e4', '#451a03', '#78716c'][i], spr: ['perro0', 'gato0', 'perro2', 'perro1', 'gato1'][i], cat: i === 1 || i === 4, bark: 0 }); });
        [[1230, 1010, 'guitarra'], [760, 2580, 'guitarra'], [2700, 1300, 'acordeon']].forEach(([x, y, k]) => { const s = x > WORLD_SIZE ? { x, y } : at(x, y); this.busk.push({ x: s.x, y: s.y, k, angle: Math.PI / 2, t: 0 }); });
        [[690, 1020, '🌰', 'CASTAÑAS', 30, 18], [1650, 590, '🥨', 'CHURROS', 40, 25], [1180, 2590, '🍦', 'HORCHATA', 35, 20], [1660, 3070, '🥘', 'FIDEUÀ', 70, 45], [2720, 800, '🍉', 'SANDÍA', 30, 18]].forEach(([x, y, ic, n, p, hp]) => { const s = x > WORLD_SIZE ? { x, y } : at(x, y, 26); this.carts.push({ x: s.x, y: s.y, ic, n, p, hp }); });
        [[660, 300], [1640, 1130], [1160, 2090], [680, 2570], [1640, 3050], [2650, 1700], [2650, 500]].forEach(([x, y], i) => { const s = x > WORLD_SIZE ? { x, y } : at(x, y, 24); this.benches.push({ x: s.x, y: s.y, old: i % 2 === 0 }); });
        const lot = G.vacantLots[1]; if (lot) { const cx = (lot.tx + lot.tw / 2) * TILE_SIZE, cy = (lot.ty + lot.th / 2) * TILE_SIZE; this.ball = { x: cx, y: cy, vx: 0, vy: 0, hx: cx, hy: cy }; this.kids = [0, 1, 2].map(i => ({ x: cx + i * 30 - 30, y: cy + 40, a: 0, ph: i })); }
        this.btn = document.createElement('button'); this.btn.className = 'btn-84 btn-amber'; this.btn.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:132px;z-index:45;display:none;font-size:13px;padding:6px 14px'; this.btn.onclick = () => this.toggleJob(); document.body.appendChild(this.btn);
        window.addEventListener('keydown', e => { if (e.code === 'KeyT' && !e.repeat && this.btn.style.display !== 'none') this.toggleJob(); });
      },
      scare(f, px, py, pow) { f.t = 16; f.b.forEach(b => { const a = Math.atan2(f.y + b.dy - py, f.x + b.dx - px) + (Math.random() - 0.5) * 1.2; b.fx = Math.cos(a) * (150 + Math.random() * 120); b.fy = Math.sin(a) * (150 + Math.random() * 120) - 60; b.fl = 1; }); if (Math.hypot(px - f.x, py - f.y) < 500) for (let i = 0; i < 3; i++) setTimeout(() => AudioEngine.playOneShot(900 + Math.random() * 500, 'triangle', 0.05, 0.02, 500), i * 60); },
      toggleJob() {
        const G = Game, v = G.player.inVehicle;
        if (this.job) { this.job = null; showToast('🚕 Apagas el taxímetro'); return; }
        if (!v || v.specKey !== 'taxi') return;
        if (G.player.calenton >= 1) return showToast('🚕 Con la pasma detrás no hay quien coja clientes');
        this.job = { ph: 0, streak: 0 }; this.newFare(); showToast('🚕 Taxímetro en marcha. Recoge al cliente (flecha amarilla)');
      },
      newFare() {
        const G = Game, P = v5pos(), j = this.job; let sp = null; for (let i = 0; i < 12 && !sp; i++) { const r = G.roadSpawnPoint(P.x, P.y, 420, 900); if (r) sp = r; } if (!sp) { this.job = null; return; }
        const off = sp.angle === 0 || Math.abs(sp.angle) > 3 ? { x: 0, y: sp.angle === 0 ? 34 : -34 } : { x: sp.angle > 0 ? -34 : 34, y: 0 };
        j.ph = 0; j.px = sp.x + off.x; j.py = sp.y + off.y; j.rx = sp.x; j.ry = sp.y; j.role = ['civil', 'civil', 'civil', 'quinqui'][(Math.random() * 4) | 0]; j.o = { x: j.px, y: j.py, angle: 0, walkPhase: 0 }; this.crash = 0;
      },
      update(dt) {
        const G = Game, P = G.player, pos = v5pos(), v = P.inVehicle, spd = v ? Math.hypot(v.vx, v.vy) : Math.hypot(P.vx, P.vy);
        if (!this.built) this.build();
        // palomas y gaviotas
        this.flocks.forEach(f => {
          if (f.t > 0) { f.t -= dt; f.b.forEach(b => { if (b.fl > 0) { b.dx += b.fx * dt; b.dy += b.fy * dt; b.fl = Math.max(0, b.fl - dt * 0.5); if (b.fl <= 0) { b.dx = (Math.random() - 0.5) * 50; b.dy = (Math.random() - 0.5) * 36; } } }); return; }
          const d = Math.hypot(pos.x - f.x, pos.y - f.y);
          if (d < (v ? 95 : 48) && spd > (v ? 30 : 70)) this.scare(f, pos.x, pos.y);
          else if (G.vehicles.some(c => c !== v && Math.hypot(c.x - f.x, c.y - f.y) < 50 && (c.curAiSpeed || 0) > 40)) this.scare(f, f.x, f.y + 40);
          else f.b.forEach(b => { b.a += dt * (0.6 + Math.sin(G.tick + b.dx) * 0.4); if (Math.random() < dt * 0.4) { b.dx += (Math.random() - 0.5) * 8; b.dy += (Math.random() - 0.5) * 6; b.dx = v5clamp(b.dx, -34, 34); b.dy = v5clamp(b.dy, -24, 24); } });
        });
        // perros
        this.dogs.forEach(d => {
          d.t -= dt; if (d.bark > 0) d.bark -= dt;
          const dp = Math.hypot(pos.x - d.x, pos.y - d.y);
          if (dp < 70 && !v && d.fed > 0) { d.a = Math.atan2(pos.y - d.y, pos.x - d.x); if (dp > 30) { d.x += Math.cos(d.a) * 90 * dt; d.y += Math.sin(d.a) * 90 * dt; } d.mv = dp > 30; d.fed -= dt; return; }
          if (dp < 90 && v && spd > 120) { d.a = Math.atan2(d.y - pos.y, d.x - pos.x); d.t = 1.2; d.run = true; if (d.bark <= 0) { d.bark = 2; G.addPopup(d.x, d.y - 16, d.cat ? '¡Miau!' : '¡Guau!', '#e7e5e4'); AudioEngine.playOneShot(d.cat ? 900 : 420, d.cat ? 'triangle' : 'square', 0.07, 0.03, d.cat ? 600 : 260); } }
          if (d.t <= 0) { d.t = 1.5 + Math.random() * 3; d.run = false; d.mv = Math.random() < 0.6; d.a = Math.hypot(d.x - d.hx, d.y - d.hy) > 160 ? Math.atan2(d.hy - d.y, d.hx - d.x) : Math.random() * 6.28; }
          if (d.mv || d.run) { const sp = d.run ? 130 : 34, nx = d.x + Math.cos(d.a) * sp * dt, ny = d.y + Math.sin(d.a) * sp * dt; if (!G.collidesWorld(nx, ny, 8)) { d.x = nx; d.y = ny; } else d.a += 2; }
        });
        // músicos
        let near = 0; this.busk.forEach(b => { b.t += dt; const d = Math.hypot(pos.x - b.x, pos.y - b.y); if (d < 300) near = Math.max(near, 1 - d / 300); }); this.buskNear = near;
        // niños y balón
        if (this.ball) {
          const b = this.ball; b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= Math.pow(0.25, dt); b.vy *= Math.pow(0.25, dt);
          if (Math.hypot(b.x - b.hx, b.y - b.hy) > 150) { const a = Math.atan2(b.hy - b.y, b.hx - b.x); b.vx += Math.cos(a) * 260 * dt; b.vy += Math.sin(a) * 260 * dt; }
          if (Math.hypot(pos.x - b.x, pos.y - b.y) < (v ? 28 : 14) && spd > 20) { const a = Math.atan2(b.y - pos.y, b.x - pos.x); b.vx = Math.cos(a) * (120 + spd * 0.9); b.vy = Math.sin(a) * (120 + spd * 0.9); if (!v && !b.said) { b.said = 4; G.addPopup(b.x, b.y - 18, '¡Pásala, pásala!', '#fde68a'); } AudioEngine.playOneShot(180, 'sine', 0.06, 0.05, 90); }
          if (b.said > 0) b.said -= dt;
          this.kids.forEach((k, i) => { const tx = b.x + Math.cos(i * 2.1 + G.tick * 0.3) * 22, ty = b.y + Math.sin(i * 2.1 + G.tick * 0.3) * 22, d = Math.hypot(tx - k.x, ty - k.y); k.a = Math.atan2(ty - k.y, tx - k.x); k.mv = d > 8; if (d > 8) { k.x += Math.cos(k.a) * 78 * dt; k.y += Math.sin(k.a) * 78 * dt; } if (Math.hypot(b.x - k.x, b.y - k.y) < 12 && Math.random() < dt * 1.5) { const a = Math.random() * 6.28; b.vx = Math.cos(a) * 170; b.vy = Math.sin(a) * 170; } });
        }
        // sentado en un banco
        if (this.sit) { if (v || Math.hypot(P.vx, P.vy) > 10 || P.calenton >= 1) this.sit = null; else { this.sit.t += dt; P.hp = Math.min(P.maxHp, P.hp + dt * 2.5); G.camera.zoom += (0.78 - G.camera.zoom) * Math.min(1, dt * 1.2); Cine.bars += (0.55 - Cine.bars) * Math.min(1, dt * 3); } }
        // sirena de barco en el puerto
        this.hornT -= dt; if (this.hornT <= 0) { this.hornT = 70 + Math.random() * 80; if (pos.y > 2900) { AudioEngine.playOneShot(98, 'sawtooth', 1.6, 0.05, 92); } }
        // taxi
        const taxi = v && v.specKey === 'taxi';
        if (this.btn) { const show = taxi && !Golpe.ph; if (show !== (this.btn.style.display !== 'none')) this.btn.style.display = show ? 'block' : 'none'; if (show) { const tx = this.job ? '🚕 FIN DE SERVICIO [T]' : '🚕 TRABAJAR DE TAXISTA [T]'; if (this.btn.textContent !== tx) this.btn.textContent = tx; } }
        if (this.job) {
          const j = this.job;
          if (!taxi) { this.job = null; showToast('🚕 Sin taxi no hay servicio'); return; }
          if (P.calenton >= 1) { this.job = null; showToast('🚕 El cliente se baja corriendo al ver a la policía'); return; }
          if (j.ph === 0) { if (Math.hypot(v.x - j.rx, v.y - j.ry) < 60 && spd < 45) { const ds = G.buildings.filter(b => b.doorX !== null && Math.hypot(b.doorX - v.x, b.doorY - v.y) > 650 && b.doorX > 0 && b.doorX < WORLD_SIZE); const b = ds[(Math.random() * ds.length) | 0]; j.ph = 1; j.b = b; j.d0 = Math.hypot(b.doorX - v.x, b.doorY - v.y); j.t = 0; this.crash = 0; AudioEngine.playOneShot(660, 'sine', 0.1, 0.05); showToast(`🚕 "A ${b.name}, y sin correr, ¿eh?"`); } }
          else { j.t += dt; if (Math.hypot(v.x - j.b.doorX, v.y - (j.b.doorY + 60)) < 95 && spd < 45) { const base = 90 + Math.round(j.d0 * 0.22), tip = this.crash === 0 ? Math.round(base * 0.35) : 0, bonus = Math.round(base * j.streak * 0.1), tot = base + tip + bonus; P.pelas += tot; j.streak = Math.min(8, j.streak + 1); AudioEngine.playCash(); G.stat('carreras'); G.addRespect(4); G.addPopup(v.x, v.y - 30, `+${tot} PTA`, '#4ade80'); showToast(`🚕 Carrera: ${base} PTA${tip ? ` + ${tip} de propina por conducir fino` : (this.crash ? ' · sin propina por los golpes' : '')}${bonus ? ` + ${bonus} racha ×${j.streak}` : ''}`); this.newFare(); } }
        }
      },
      context() {
        const G = Game, P = G.player;
        if (this.sit) return { type: 'v5', icon: '🚶', label: 'LEVANTARSE', border: '#78716c', bg: 'rgba(28,25,23,0.85)', run: () => { this.sit = null; } };
        const c = this.carts.find(c => Math.hypot(P.x - c.x, P.y - c.y) < 46); if (c) return { type: 'v5', icon: c.ic, label: `${c.n}\n${c.p} PTA`, border: '#fb923c', bg: 'rgba(124,45,18,0.92)', run: () => { if (P.pelas < c.p) return showToast('No te llega'); P.pelas -= c.p; P.hp = Math.min(P.maxHp, P.hp + c.hp); AudioEngine.playCash(); G.updateHud(); showToast(`${c.ic} ${c.n}: +${c.hp} salud`); const d = this.dogs.find(d => Math.hypot(d.x - P.x, d.y - P.y) < 160); if (d) { d.fed = 25; G.addPopup(d.x, d.y - 16, '❤', '#f87171'); } } };
        const b = this.busk.find(b => Math.hypot(P.x - b.x, P.y - b.y) < 50); if (b) return { type: 'v5', icon: '🪙', label: 'PROPINA\n25 PTA', border: '#fde047', bg: 'rgba(113,63,18,0.92)', run: () => { if (P.pelas < 25) return showToast('Ni para eso'); P.pelas -= 25; G.addRespect(3); G.addPopup(b.x, b.y - 30, '¡Olé! Gracias, maestro', '#fde68a'); AudioEngine.playCash(); G.updateHud(); } };
        const s = this.benches.find(s => Math.hypot(P.x - s.x, P.y - s.y) < 40); if (s && P.calenton < 1) return { type: 'v5', icon: '🪑', label: 'SENTARSE', border: '#a8a29e', bg: 'rgba(41,37,36,0.92)', run: () => { this.sit = { t: 0, s }; P.x = s.x; P.y = s.y + 4; P.vx = P.vy = 0; P.angle = Math.PI / 2; showToast(s.old ? '🪑 "Siéntate, hijo, que la vida son dos días."' : '🪑 Te sientas a ver pasar Barcelona'); } };
        return null;
      },
      waypoint() { const j = this.job; if (!j) return null; return j.ph === 0 ? { x: j.rx, y: j.ry, color: '#facc15' } : { x: j.b.doorX, y: j.b.doorY + 60, color: '#4ade80' }; },
      renderGround(ctx) {
        const G = Game, cam = G.camera, vw = G.canvas.width / 2 / cam.zoom + 80, vh = G.canvas.height / 2 / cam.zoom + 80, inV = (x, y) => Math.abs(x - cam.x) < vw && Math.abs(y - cam.y) < vh;
        if (!this.built) return;
        this.benches.forEach(s => { if (!inV(s.x, s.y)) return; if (City25.drawSprite(ctx, 'props/banco_madera', s.x, s.y + 10, 0.5)) {} else if (V7I.ok('banco')) ctx.drawImage(V7I.banco, s.x - 26, s.y - 14, 52, 28); else { ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(s.x - 22, s.y - 4, 48, 14); ctx.fillStyle = '#7c4a21'; ctx.fillRect(s.x - 24, s.y - 8, 48, 6); ctx.fillRect(s.x - 24, s.y, 48, 6); ctx.fillStyle = '#292524'; ctx.fillRect(s.x - 24, s.y - 9, 3, 16); ctx.fillRect(s.x + 21, s.y - 9, 3, 16); } });
        this.carts.forEach(c => { if (!inV(c.x, c.y)) return; if (V7I.ok('carro_' + c.n.toLowerCase())) ctx.drawImage(V7I['carro_' + c.n.toLowerCase()], c.x - 24, c.y - 24, 48, 48); else { ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(c.x - 16, c.y - 10, 38, 28); ctx.fillStyle = '#b45309'; ctx.fillRect(c.x - 19, c.y - 14, 38, 28); for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? '#fef3c7' : '#dc2626'; ctx.fillRect(c.x - 19 + i * 9.5, c.y - 14, 9.5, 8); } ctx.fillStyle = '#1c1917'; ctx.beginPath(); ctx.arc(c.x - 12, c.y + 15, 4, 0, 7); ctx.arc(c.x + 12, c.y + 15, 4, 0, 7); ctx.fill(); } ctx.font = '16px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(c.ic, c.x, c.y + 8); ctx.font = 'bold 9px "Share Tech Mono", monospace'; ctx.fillStyle = '#fed7aa'; ctx.fillText(c.n, c.x, c.y - 19); });
        // bombillas de verbena en el Raval (de noche se encienden)
        if (cam.y + vh > 2540 && cam.y - vh < 3040) { const on = G.darkness > 0.3; for (let y = 2560; y < 3030; y += 118) { if (Math.abs(y - cam.y) > vh) continue; G.roadTileCols.forEach(c => { const x0 = c * TILE_SIZE - 6, x1 = (c + 1) * TILE_SIZE + 6; if (Math.abs(x0 - cam.x) > vw + 100) return; if (V7I.ok('verbena')) { const im = V7I.verbena, ww = x1 - x0, hh = ww * im.naturalHeight / im.naturalWidth; ctx.strokeStyle = 'rgba(20,20,24,.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, y); ctx.quadraticCurveTo((x0 + x1) / 2, y + hh * 1.1, x1, y); ctx.stroke(); ctx.globalAlpha = on ? 1 : 0.55; ctx.drawImage(im, x0, y - 2, ww, hh); ctx.globalAlpha = 1; return; } ctx.strokeStyle = 'rgba(20,20,24,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, y); ctx.quadraticCurveTo((x0 + x1) / 2, y + 12, x1, y); ctx.stroke(); for (let i = 0; i <= 6; i++) { const t = i / 6, bx = x0 + (x1 - x0) * t, by = y + 12 * 4 * t * (1 - t) * 0.5; ctx.fillStyle = on ? ['#f472b6', '#fde047', '#67e8f9', '#4ade80'][(i + c) % 4] : '#78716c'; ctx.beginPath(); ctx.arc(bx, by, on ? 3 : 2, 0, 7); ctx.fill(); } }); } }
      },
      renderWorld(ctx) {
        const G = Game, cam = G.camera, vw = G.canvas.width / 2 / cam.zoom + 160, vh = G.canvas.height / 2 / cam.zoom + 160, inV = (x, y) => Math.abs(x - cam.x) < vw && Math.abs(y - cam.y) < vh;
        if (!this.built) return;
        this.dogs.forEach(d => { if (!inV(d.x, d.y)) return; const dk = d.run && d.spr === 'perro0' && V7I.ok('perro0_corre') ? 'perro0_corre' : d.spr; if (V7I.ok(dk)) { v7bill(ctx, dk, d.x, d.y, Math.cos(d.a) < 0, d.cat ? 15 : 18, (d.mv || d.run) ? Math.abs(Math.sin(G.tick * 12)) * -1.5 : 0); return; } ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.a); const wg = (d.mv || d.run) ? Math.sin(G.tick * 14) * 2 : 0; ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(1, 3, 9, 5, 0, 0, 7); ctx.fill(); ctx.fillStyle = d.col; ctx.beginPath(); ctx.ellipse(0, 0, 8, 4.2, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(8, 0, 3.6, 0, 7); ctx.fill(); ctx.fillRect(-12, -1 + wg * 0.4, 5, 2); ctx.fillStyle = '#1c1917'; ctx.fillRect(10, -1, 2, 2); ctx.restore(); });
        this.busk.forEach(b => { if (!inV(b.x, b.y)) return; const key = 'musico_' + b.k; if (V7I.ok(key)) { const im = V7I[key], hh = 40, ww = hh * im.naturalWidth / im.naturalHeight; ctx.drawImage(im, b.x - ww / 2, b.y - hh * 0.64 + Math.sin(b.t * 5) * 1, ww, hh); } else { const tex = SpriteAtlas.tex.char_civil_0; if (tex) drawPerson(ctx, tex, b, false); ctx.font = '15px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(b.k === 'guitarra' ? '🎸' : '🪗', b.x + 10, b.y + 6 + Math.sin(b.t * 6) * 1.5); } ctx.fillStyle = '#1c1917'; ctx.fillRect(b.x - 12, b.y + 16, 24, 8); ctx.fillStyle = '#fde047'; ctx.fillRect(b.x - 6, b.y + 18, 3, 3); ctx.fillRect(b.x + 2, b.y + 19, 3, 3); if (Math.sin(b.t * 2) > 0.3) { ctx.font = '12px sans-serif'; ctx.fillStyle = '#fde68a'; ctx.fillText('♪', b.x + 16 + Math.sin(b.t * 3) * 4, b.y - 20 - (b.t * 14 % 16)); } });
        if (this.ball) { const b = this.ball; if (inV(b.x, b.y)) { this.kids.forEach((k, ki) => { if (V7I.ok('nino' + ki)) { v7bill(ctx, 'nino' + ki, k.x, k.y, Math.cos(k.a) < 0, 24, k.mv ? Math.abs(Math.sin(G.tick * 11 + ki)) * -2 : 0); return; } const tex = SpriteAtlas.tex.char_civil_0; if (tex) { ctx.save(); ctx.translate(k.x, k.y); ctx.scale(0.72, 0.72); ctx.translate(-k.x, -k.y); k.angle = k.a; k.walkPhase = (k.walkPhase || 0) + (k.mv ? 0.2 : 0); drawPerson(ctx, tex, k, k.mv); ctx.restore(); } }); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(b.x + 2, b.y + 3, 5, 3, 0, 0, 7); ctx.fill(); if (V7I.ok('balon')) { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate((b.x + b.y) * 0.08); ctx.drawImage(V7I.balon, -5, -5, 10, 10); ctx.restore(); } else { ctx.fillStyle = '#f5f5f4'; ctx.beginPath(); ctx.arc(b.x, b.y, 4.5, 0, 7); ctx.fill(); ctx.strokeStyle = '#1c1917'; ctx.lineWidth = 1; ctx.stroke(); } } }
        this.benches.forEach(s => { if (s.old && inV(s.x, s.y)) { const tex = SpriteAtlas.tex.char_civil_0; if (tex) { const o = s.o || (s.o = { x: s.x - 10, y: s.y - 2, angle: Math.PI / 2 }); drawPerson(ctx, tex, o, false); } } });
        G.buildings.forEach((b, bi) => { if (!b.cont || !inV(b.x + 60, b.y + 30)) return; if (City25.drawContainer(ctx, b, bi)) return; const k = 'cont' + (bi % 6); if (!V7I.ok(k)) return; ctx.drawImage(V7I[k], b.x, b.y, b.w, b.h); });
        if (V7I.ok('grua')) [[1190, 3755], [2010, 3755], [560, 3755]].forEach(([gx, gy]) => { if (!inV(gx, gy)) return; if (City25.drawCrane(ctx, gx, gy)) return; const im = V7I.grua, ww = 170, hh = ww * im.naturalHeight / im.naturalWidth; ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(gx - ww / 2 + 12, gy - hh / 2 + 14, ww, hh); ctx.drawImage(im, gx - ww / 2, gy - hh / 2, ww, hh); });
        this.flocks.forEach(f => { if (!inV(f.x, f.y)) return; f.b.forEach(b => { const x = f.x + b.dx, y = f.y + b.dy; if (f.t > 0 && b.fl <= 0 && f.t > 1) return; ctx.globalAlpha = b.fl > 0 ? Math.min(1, b.fl * 1.6) : 1; const bk = f.gull ? (b.fl > 0 ? 'gaviota_vuela' : 'gaviota') : (b.fl > 0 ? 'paloma_vuela' : (Math.sin(G.tick * 2 + b.a * 5) > 0.5 ? 'paloma_pica' : 'paloma')); if (V7I.ok(bk)) { const im = V7I[bk], hh = b.fl > 0 ? 13 + Math.sin(G.tick * 24 + b.a) * 2 : 10, ww = hh * im.naturalWidth / im.naturalHeight; ctx.save(); ctx.translate(x, y); if (Math.cos(b.fl > 0 ? Math.atan2(b.fy, b.fx) : b.a) < 0) ctx.scale(-1, 1); ctx.drawImage(im, -ww / 2, -hh / 2, ww, hh); ctx.restore(); } else if (b.fl > 0) { const wsp = Math.sin(G.tick * 30 + b.a) * 5; ctx.fillStyle = f.gull ? '#f5f5f4' : '#a8a29e'; ctx.beginPath(); ctx.ellipse(x, y, 3.2, 2.2, 0, 0, 7); ctx.fill(); ctx.strokeStyle = f.gull ? '#e7e5e4' : '#78716c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 6, y - wsp); ctx.lineTo(x, y); ctx.lineTo(x + 6, y - wsp); ctx.stroke(); } else { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x + 1, y + 2, 3, 1.6, 0, 0, 7); ctx.fill(); ctx.fillStyle = f.gull ? '#f5f5f4' : '#9ca3af'; ctx.beginPath(); ctx.ellipse(x, y, 3, 2, b.a, 0, 7); ctx.fill(); ctx.fillStyle = f.gull ? '#fbbf24' : '#57534e'; ctx.beginPath(); ctx.arc(x + Math.cos(b.a) * 3, y + Math.sin(b.a) * 3 + (Math.sin(G.tick * 7 + b.a * 3) > 0.6 ? 1 : 0), 1.3, 0, 7); ctx.fill(); } }); ctx.globalAlpha = 1; });
        const j = this.job; if (j) { if (j.ph === 0 && inV(j.px, j.py)) { if (V7I.ok('pasajero')) v7bill(ctx, 'pasajero', j.px, j.py, j.rx < j.px, 40, 0); else { const tex = SpriteAtlas.tex[`char_${j.role}_0`]; if (tex) drawPerson(ctx, tex, j.o, false); ctx.font = '16px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🙋', j.px, j.py - 22 + Math.sin(G.tick * 6) * 2); } ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.arc(j.rx, j.ry, 34, 0, 7); ctx.stroke(); ctx.setLineDash([]); } if (j.ph === 1) { const x = j.b.doorX, y = j.b.doorY + 60; if (inV(x, y)) { ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.arc(x, y, 40, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🏁', x, y + 6); } } }
      },
      hud(ctx, w, h) { if (Garaje.hintT && Game.player.inVehicle) { ctx.save(); ctx.font = 'bold 13px "Share Tech Mono", monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#4ade80'; ctx.shadowColor = '#000'; ctx.shadowBlur = 6; ctx.fillText('🅿️ Para aquí un momento para meter el coche en el garaje', w / 2, h * 0.3); ctx.restore(); } const j = this.job; if (!j) return; ctx.save(); ctx.font = 'bold 12px "Share Tech Mono", monospace'; ctx.textAlign = 'center'; const t = j.ph === 0 ? '🚕 RECOGE AL CLIENTE (para junto a él)' : `🚕 DESTINO: ${j.b.name}${this.crash ? ' · sin propina' : ' · propina si no chocas'}`, tw = ctx.measureText(t).width + 20; ctx.fillStyle = 'rgba(12,10,9,.82)'; ctx.fillRect(w / 2 - tw / 2, h - 108, tw, 22); ctx.strokeStyle = '#facc15'; ctx.strokeRect(w / 2 - tw / 2, h - 108, tw, 22); ctx.fillStyle = '#fde68a'; ctx.fillText(t, w / 2, h - 93); ctx.restore(); }
    };

    /* ---------- pegamento ---------- */
    const V7 = {
      passthru: false,
      enter(b, first) {
        const G = Game; if (b.type === 'safehouse' && (G.campaignStep === 2 || (G.campaignStep === 3 && G.hasBankLootM4))) return false;
        if (!first) return ['safehouse', 'billar', 'corrupt_bar', 'tienda', 'market', 'pharmacy', 'bank'].includes(b.type) || !!b.v7;
        if (b.type === 'taller') { Taller.modal(); return true; }
        if ((b.type === 'pharmacy' || b.type === 'bank') && b.cooldown > 0 && false) return false;
        return Interior.enter(b);
      },
      update(dt) { Ritmo.update(dt); Garaje.update(dt); Vivo.update(dt); const T = SpriteAtlas.tex; Game.buildings.forEach(b => { if (b.v7 && V7I.ok(b.roofKey)) T[b.roofKey] = V7I[b.roofKey]; }); },
      context() { return Garaje.context() || Vivo.context(); },
      waypoint() { return Vivo.waypoint(); },
      save() { return { gar: Garaje.cars }; },
      load(d) { if (d && d.gar) Garaje.cars = d.gar.filter(c => VEHICLES[c.k]); }
    };
    (() => {
      const w = (obj, k, fn) => { const o = obj[k]; obj[k] = function (...a) { return fn.call(this, o, ...a); }; };
      w(V5, 'update', function (o, dt) { o.call(this, dt); V7.update(dt); });
      w(V5, 'context', function (o) { return V7.context() || o.call(this); });
      w(V5, 'renderGround', function (o, ctx) { o.call(this, ctx); Garaje.renderGround(ctx); Vivo.renderGround(ctx); });
      w(V5, 'renderWorld', function (o, ctx) { o.call(this, ctx); Vivo.renderWorld(ctx); });
      w(V5, 'renderScreen', function (o, ctx, w2, h, sx, sy) { o.call(this, ctx, w2, h, sx, sy); Vivo.hud(ctx, w2, h); });
      w(Golpe, 'waypoint', function (o) { return o.call(this) || V7.waypoint(); });
      w(Game, 'onCrash', function (o, sp) { if (sp > 70) Vivo.crash++; return o.call(this, sp); });
      w(Game, 'getDistrictAt', function (o, x, y) { if (x >= 0 && x <= WORLD_SIZE) { const d = Mundo.district(x, y); if (d) return d; } return o.call(this, x, y); });
      w(Game, 'saveExtra', function (o) { const r = o.call(this) || {}; r.v7 = V7.save(); return r; });
      w(Game, 'loadExtra', function (o, e) { o.call(this, e); if (e && e.v7) V7.load(e.v7); });
      w(V6, 'openAlbum', function (o) { o.call(this); const b = document.getElementById('modalBody'); if (b && typeof V7I_SRC !== 'undefined' && V7I_SRC.banner_vida) b.insertAdjacentHTML('afterbegin', `<img src="${V7I_SRC.banner_vida}" style="width:100%;max-height:120px;object-fit:cover;object-position:center 60%;border-radius:6px;display:block;margin-bottom:6px">`); });
      w(V5, 'onBusted', function (o) { Interior.on = false; Vivo.job = null; Vivo.sit = null; return o.call(this); });
      // música: gramola en bares y músicos callejeros
      w(Rumba, 'frame', function (o, dt) {
        const A = AudioEngine, P = Game.player, amb = (Interior.on && Interior.music) || (!P.inVehicle && Vivo.buskNear > 0.05 && P.calenton < 1);
        if (!amb) return o.call(this, dt);
        if (!A.enabled || !this.ensure() || A.ctx.state !== 'running') return;
        const want = Interior.on ? 0.42 : 0.5 * Vivo.buskNear; this.vol += (want - this.vol) * Math.min(1, dt * 2.5); this.g.gain.value = this.vol;
        const now = A.ctx.currentTime; if (this.next < now) this.next = now + 0.06;
        while (this.next < now + 0.14) { if (this.step % 16 === 0) this.zone = Interior.on ? 'friendly' : 'mar'; this.sched(this.step, this.next, Interior.on ? 1 : 0, this.zone); this.step++; this.next += 60 / (Interior.on ? 104 : 92) / 4; }
      });
      // pantalla de carga: espera a los sprites, construye el mundo y calienta suelo/luces antes de soltar al jugador
      const Load = {
        tips: ['Acércate a una puerta para entrar en bares, bancos, tiendas y pisos.', 'El garaje del piso franco esconde tu coche y despista a la policía.', 'Cuanta más fama, más bandas rivales te buscan por las calles.', 'Con un taxi puedes sacarte unas pelas paseando a pasajeros por Barcelona.', 'El Raval y El Port tienen reglas propias. Cuidado con a quién provocas.', 'Pasea sin prisa: la ciudad cambia con la hora y la gente.', 'Completa el álbum de cromos con cada golpe y cada hazaña.', 'Si el juego va justo, el botón 💡 cambia la calidad de la iluminación.'],
        el: null, bar: null, pct: null, msg: null, tip: null,
        build() {
          if (this.el) return;
          const st = document.createElement('style'); st.textContent = '#ld84{position:fixed;inset:0;z-index:99999;background:radial-gradient(ellipse at 50% 40%,#2a1d12 0%,#0c0b0e 70%);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#ffb84d;font-family:"Chakra Petch",sans-serif;transition:opacity .5s;text-align:center;padding:16px}#ld84 h1{margin:0;font-size:clamp(34px,9vw,68px);letter-spacing:.12em;text-shadow:0 0 24px rgba(255,184,77,.55);font-weight:700}#ld84 h2{margin:4px 0 26px;font-size:clamp(12px,3vw,18px);letter-spacing:.5em;color:#e8d5b0;font-weight:400}#ld84 .bx{width:min(420px,78vw);height:10px;border:2px solid #c28b44;border-radius:6px;overflow:hidden;background:#150f09}#ld84 .bx i{display:block;height:100%;width:0;background:linear-gradient(90deg,#c28b44,#ffb84d);transition:width .25s}#ld84 .pc{margin-top:10px;font:14px "Share Tech Mono",monospace;color:#ffb84d}#ld84 .tp{margin-top:26px;max-width:min(460px,84vw);font-size:clamp(12px,3.2vw,15px);line-height:1.45;color:#cdbb99;min-height:44px}#ld84 .st{position:absolute;bottom:14px;font:11px "Share Tech Mono",monospace;color:#7c6a52;letter-spacing:.2em}';
          const el = document.createElement('div'); el.id = 'ld84'; el.innerHTML = '<h1>BARNA ’84</h1><h2>LA ERA QUINQUI</h2><div class="bx"><i></i></div><div class="pc"></div><div class="tp"></div><div class="st">BARCELONA · 1984</div>';
          el.appendChild(st); document.body.appendChild(el); this.el = el; this.bar = el.querySelector('i'); this.pct = el.querySelector('.pc'); this.tip = el.querySelector('.tp');
          this.tip.textContent = this.tips[Math.floor(Math.random() * this.tips.length)]; this.tipI = setInterval(() => { this.tip.textContent = this.tips[Math.floor(Math.random() * this.tips.length)]; }, 3200);
        },
        set(p, m) { this.p = Math.max(this.p || 0, p); this.bar.style.width = this.p + '%'; this.pct.textContent = (m || '') + ' ' + Math.round(this.p) + '%'; },
        done() { clearInterval(this.tipI); this.el.style.opacity = '0'; setTimeout(() => { try { this.el.remove(); } catch (e) {} this.el = null; this.p = 0; window.__loading = false; }, 520); }
      };
      const frame = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
      const origLaunch = window.launchGame;
      window.launchGame = async function (cont) {
        if (window.__loading) return;
        window.__loading = true; const tStart = performance.now(); Load.build(); Load.set(2, 'Cargando');
        try {
          await frame();
          const all = []; [typeof SPR !== 'undefined' && SPR, typeof ENV !== 'undefined' && ENV, V6I, V7I].forEach(o => { if (o) Object.values(o).forEach(v => { if (v instanceof HTMLImageElement) all.push(v); }); });
          const t0 = performance.now();
          while (performance.now() - t0 < 12000) { const n = all.filter(i => i.complete).length; Load.set(2 + 18 * n / Math.max(1, all.length), 'Cargando imágenes'); if (n >= all.length) break; await new Promise(r => setTimeout(r, 60)); }
          for (const i of all) { try { if (i.decode) await i.decode(); } catch (e) {} }
          await CargaTotal.imagenes(p => Load.set(20 + 22 * p, 'Cargando la ciudad'));
          Load.set(42, 'Construyendo Barcelona'); await frame();
          origLaunch.call(window, cont); await frame();
          const G = Game, c = G.camera, sx = c.x, sy = c.y, tc = document.createElement('canvas').getContext('2d'), offs = [[0, 0], [-700, 0], [700, 0], [0, -700], [0, 700], [-700, -700], [700, -700], [-700, 700], [700, 700]];
          for (let i = 0; i < offs.length; i++) { c.x = sx + offs[i][0]; c.y = sy + offs[i][1]; try { G.renderGroundTiles(tc, G.canvas.width, G.canvas.height); } catch (e) {} Load.set(45 + 15 * (i + 1) / offs.length, 'Preparando calles'); await frame(); }
          c.x = sx; c.y = sy; Load.set(65, 'Encendiendo farolas'); { const dk = G.darkness; G.darkness = 1; try { G.render(); await frame(); G.render(); } catch (e) {} G.darkness = dk; } await frame();
          await CargaTotal.ensayo((p, m) => Load.set(70 + 25 * p, m));
          await CargaTotal.espera(tStart, Load);
        } catch (e) { try { console.error(e); } catch (_) {} }
        Load.done(); Precarga.start();
      };
      w(Game, 'update', function (o, dt) { if (window.__loading) return; return o.call(this, dt); });
      // rendimiento: calentar el suelo del exterior mientras estás dentro y medidor opcional (#perf)
      w(Interior, 'enter', function (o, b) { const r = o.call(this, b); try { const G = Game, c = G.camera, sx = c.x, sy = c.y; c.x = b.doorX; c.y = b.doorY; if (!Interior._wc) { Interior._wc = document.createElement('canvas'); Interior._wc.width = Interior._wc.height = 2; } G.renderGroundTiles(Interior._wc.getContext('2d'), G.canvas.width, G.canvas.height); c.x = sx; c.y = sy; } catch (e) {} return r; });
      const Perf = { on: /perf/.test(location.hash), f: [], t: 0, leave: 0, worst: 0 };
      w(Interior, 'leave', function (o, silent) { Perf.leave = 90; Perf.worst = 0; return o.call(this, silent); });
      w(Game, 'render', function (o) {
        const r = o.call(this);
        { const n0 = performance.now(), d0 = Perf.t ? n0 - Perf.t : 16; Perf.g = Perf.g || { s: 0, n: 0 }; if (d0 < 250) { Perf.g.s += d0; Perf.g.n++; }
          if (Perf.g.n >= 150) { const av = Perf.g.s / Perf.g.n; Perf.g.s = 0; Perf.g.n = 0;
            if (av > 40 && Lux.q > 0 && Game.state !== 'menu') { Lux.q--; Lux.sync(); } } }
        if (!Perf.on) { Perf.t = performance.now(); return r; }
        const n = performance.now(), d = Perf.t ? n - Perf.t : 16; Perf.t = n; Perf.f.push(d); if (Perf.f.length > 120) Perf.f.shift(); if (Perf.leave > 0) { Perf.leave--; Perf.worst = Math.max(Perf.worst, d); }
        const avg = Perf.f.reduce((a, b) => a + b, 0) / Perf.f.length, mx = Math.max(...Perf.f), ctx = this.ctx;
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillRect(8, this.canvas.height - 44, 250, 36); ctx.fillStyle = '#4ade80'; ctx.font = '12px monospace'; ctx.textAlign = 'left';
        ctx.fillText(`${Math.round(1000 / avg)} fps · media ${avg.toFixed(0)} ms · pico ${mx.toFixed(0)} ms`, 14, this.canvas.height - 28); ctx.fillText(`tras salir: pico ${Perf.worst.toFixed(0)} ms`, 14, this.canvas.height - 13); ctx.restore(); return r;
      });
      // luces del mundo nuevo
    })();

