    function playBet(type, bet, title) {
      const P = Game.player;
      if (P.pelas < bet) return showToast(`Necesitas ${bet} PTA`);
      if (type !== 'slots') { P.pelas -= bet; Game.updateHud(); }
      closeModal();
      MG.start(type, { bet, title, done: (r) => {
        if (r.cancelled && type !== 'slots') { showToast('Te piras de la mesa y pierdes la apuesta'); return; }
        if (type === 'pool') { if (r.win) { const g = Math.round(bet * 2.4); P.pelas += g; Game.stat('billarGanados'); Game.addPopup(P.x, P.y - 26, `+${g} PTA`, '#4ade80'); showToast(`🎱 ¡Ganas ${g} PTA!`); AudioEngine.playCash(); } else showToast('🎱 Pierdes la partida'); }
        else if (type === 'darts') { if (r.win) { const g = bet * r.mult; P.pelas += g; Game.stat('dardosGanados'); showToast(`🎯 ${r.score} puntos: ¡ganas ${g} PTA!`); AudioEngine.playCash(); } else showToast(`🎯 ${r.score} puntos. No llega a 100`); }
        else if (type === 'pulso') { if (r.win) { const g = bet * 2; P.pelas += g; Game.stat('pulsosGanados'); Game.addRespect(10); showToast(`💪 ¡Ganas el pulso! +${g} PTA`); AudioEngine.playCash(); } else showToast('💪 Pierdes el pulso'); }
        Game.updateHud();
      } });
    }
    function openGamesModal(kind) {
      const b = (t, bet, label, icon) => `<button class="btn-84 btn-amber" onclick="playBet('${t}',${bet},'${label}')">${icon} ${label} · ${bet} PTA</button>`;
      if (kind === 'billar') openModal('MESAS DE EL RECREO', 'Apuesta y demuestra puntería. El Chulo del barrio no perdona.', `${b('pool', 50, 'BILLAR · mesa corta', '🎱')}${b('pool', 150, 'BILLAR · mesa grande', '🎱')}${b('pool', 300, 'BILLAR · a vida o muerte', '🎱')}${b('darts', 50, 'DARDOS', '🎯')}${b('darts', 200, 'DARDOS · apuesta fuerte', '🎯')}<button class="btn-84" onclick="openBillarModal()">⬅ Volver</button>`);
      else openModal('EL CHATO · RECREATIVOS', 'Un camionero te mira el brazo y la tragaperras parpadea.', `${b('pulso', 50, 'PULSO con el camionero', '💪')}${b('pulso', 150, 'PULSO · gorila del puerto', '💪')}${b('pulso', 300, 'PULSO · campeón', '💪')}${b('slots', 20, 'TRAGAPERRAS', '🎰')}${b('slots', 100, 'TRAGAPERRAS · apuesta alta', '🎰')}<button class="btn-84" onclick="openCorruptBarModal()">⬅ Volver</button>`);
    }
    function startHeist(b) {
      const bank = b.type === 'bank';
      MG.start(bank ? 'safe' : 'till', { b, title: bank ? `🔐 REVENTANDO LA CAJA · ${b.name}` : `💊 ATRACO · ${b.name}`, done: (r) => {
        const P = Game.player;
        if (r.win) { Game.completeRobbery(b); Game.stat(bank ? 'bancos' : 'farmacias'); }
        else {
          b.cooldown = 25; Game.addCalenton(bank ? 3 : 2); Game.camera.shake = 8;
          showToast(bank ? '🚨 ¡Fallo! Se oyen las sirenas, corre' : '🚨 ¡Fallo! El mancebo ha dado la voz de alarma');
        }
      } });
    }

    function openDiaryModal() {
      const st = Game.stats, L = [['bajas','💀 Bajas'],['coches','🚗 Coches robados'],['tirones','👜 Tirones a abuelas'],['bolsazos','👵 Bolsazos recibidos'],['atropellos','🚗 Atropellos'],['derrapes','💨 Derrapes con clase'],['puentes','🔌 Coches puenteados'],['bancos','🏦 Bancos atracados'],['farmacias','💊 Farmacias atracadas'],['billarGanados','🎱 Partidas de billar ganadas'],['dardosGanados','🎯 Dardos ganados'],['pulsosGanados','💪 Pulsos ganados'],['tragaperras','🎰 Tiradas de tragaperras'],['slotsPremio','🎰 Premios gordos'],['compras','🛒 Compras en El Trastero'],['botinVendido','💰 PTA por botín vendido']];
      const rows = L.map(([k, n]) => `<div style="display:flex;justify-content:space-between;border-bottom:1px solid #3f3832;padding:3px 0"><span>${n}</span><b>${(st[k] || 0).toLocaleString('es-ES')}</b></div>`).join('');
      const inv = Object.entries(Game.player.inv).filter(([, v]) => v).map(([k, v]) => `${k} ×${v}`).join(' · ') || 'nada';
      openModal('📓 DIARIO DEL BARRIO', `<p style="font-size:12px">Mochila: ${inv}<br>Botín por vender: ${Game.player.loot.length} objetos</p>`, `<div style="font-size:12px;max-height:50vh;overflow:auto">${rows}</div><button class="btn-84" onclick="closeModal()">Cerrar</button>`);
    }
    const SHOP = [
      { k: 'palanca', n: '🔧 Palanca', d: 'Fuerza la puerta de cualquier coche aparcado', p: 120, once: 1 },
      { k: 'botiquin', n: '🩹 Botiquín', d: '+65 de salud · tecla B (se usa solo bajo el 28%)', p: 90, max: 5 },
      { k: 'cadena', n: '⛓ Cadena de bici', d: 'Arma cuerpo a cuerpo (más daño que los puños)', p: 220, once: 1 },
      { k: 'pasamontanas', n: '🎭 Pasamontañas', d: '−1 de calentón en cada atraco', p: 300, once: 1 },
      { k: 'navaja', n: '🔪 Navaja', d: 'Rápida y muy dañina', p: 380, once: 1 },
      { k: 'chaleco', n: '🧥 Chaleco antibalas', d: '+50 de blindaje', p: 500 },
      { k: 'taladro', n: '🪛 Taladro', d: 'Cajas fuertes más fáciles de abrir', p: 900, once: 1 },
      { k: 'molotov', n: '🍾 Molotov ×3', d: 'Fuego y caos (arma 4)', p: 240 },
      { k: 'cartuchos', n: '💥 Cartuchos ×4', d: 'Munición de recortada', p: 150 },
      { k: 'recortada', n: '🔫 Recortada', d: 'El arma del barrio (arma 3)', p: 1800, once: 1 }
    ];
    function openShopModal() {
      const P = Game.player, rows = SHOP.map(it => {
        const have = P.inv[it.k] || 0;
        let dis = '', tag = `${it.p} PTA`;
        if (it.once && have) { dis = 'disabled'; tag = '✔ TIENES'; }
        else if (it.k === 'botiquin' && have >= it.max) { dis = 'disabled'; tag = 'LLENO'; }
        else if (it.k === 'cartuchos' && !P.inv.recortada) { dis = 'disabled'; tag = 'NECESITAS RECORTADA'; }
        else if (P.pelas < it.p) dis = 'style="opacity:.55"';
        const ico = ITEM_ICON[it.k === 'chaleco' || it.k === 'cartuchos' ? '' : it.k] && SPR_SRC[ITEM_ICON[it.k]] ? `<img src="${SPR_SRC[ITEM_ICON[it.k]]}" style="height:26px;vertical-align:middle;margin-right:8px;image-rendering:auto">` : '';
        return `<button class="btn-84" ${dis} style="font-size:11px;text-align:left;${dis ? 'opacity:.5;' : ''}" onclick="shopBuy('${it.k}')">${ico}${it.n} — <b>${tag}</b><br><span style="opacity:.75;font-size:10px">${it.d}</span></button>`;
      }).join('');
      const lootV = P.loot.reduce((a, o) => a + o.v, 0);
      openModal('EL TRASTERO · FERRETERÍA Y MÁS',
        `<p style="font-size:12px">El Paco no hace preguntas. Tienes <b>${P.pelas.toLocaleString('es-ES')} PTA</b>.</p>`,
        `${lootV ? `<button class="btn-84 btn-green" onclick="sellLoot('trastero')">👜 Vender botín (${P.loot.length} objetos · ${lootV} PTA)</button>` : ''}<div style="display:grid;gap:6px;max-height:48vh;overflow:auto">${rows}</div><button class="btn-84" onclick="closeModal()">Salir</button>`);
    }
    function shopBuy(k) {
      const it = SHOP.find(x => x.k === k), P = Game.player;
      if (!it) return;
      if (P.pelas < it.p) return showToast(`Te faltan ${it.p - P.pelas} PTA`);
      P.pelas -= it.p;
      if (k === 'molotov') P.ammo.molotov += 3;
      else if (k === 'cartuchos') P.ammo.shotgun += 4;
      else if (k === 'chaleco') P.armor = Math.min(100, P.armor + 50);
      else P.inv[k] = (P.inv[k] || 0) + 1;
      if (k === 'cadena' || k === 'navaja' || k === 'recortada') { Game.selectWeapon({ cadena: 0, navaja: 1, recortada: 2 }[k]); }
      AudioEngine.playCash(); Game.stat('compras'); Game.updateHud();
      showToast(`🛒 ${it.n.replace(/^\S+ /, '')} comprado`);
      openShopModal();
    }
    function sellLoot(where) {
      const P = Game.player, v = P.loot.reduce((a, o) => a + o.v, 0);
      if (!P.loot.length) return showToast('No llevas botín');
      const bonus = where === 'trastero' ? 1.1 : 1;
      const gain = Math.round(v * bonus);
      P.pelas += gain; Game.stat('botinVendido', gain); P.loot = [];
      AudioEngine.playCash(); Game.addPopup(P.x, P.y - 24, `+${gain} PTA`, '#fbbf24');
      showToast(`💰 Botín vendido: +${gain} PTA`); Game.updateHud();
      where === 'trastero' ? openShopModal() : openMarketModal();
    }

    function sellCar(id) {
      const car = Game.vehicles.find(v => v.id === id);
      if (!car) return;
      const price = carSellPrice(car);
      const wasPolice = VEHICLES[car.specKey].isPolice;
      Game.vehicles = Game.vehicles.filter(v => v !== car);
      Game.player.pelas += price;
      Game.addRespect(10);
      AudioEngine.playCash();
      Game.addPopup(Game.player.x, Game.player.y - 24, `+${price} PTA`, '#fbbf24');
      if (wasPolice) Game.addCalenton(1);
      showToast(`🔧 Coche desguazado: +${price} PTA`);
      openMarketModal();
    }

    function marketBuy(kind) {
      const costs = { medkit: 120, ammo: 100, vest: 90, snitch: 220 };
      const c = costs[kind];
      if (Game.player.pelas < c) return showToast(`Necesitas ${c} PTA`);
      Game.player.pelas -= c;
      if (kind === 'medkit') Game.player.hp = Game.player.maxHp;
      else if (kind === 'ammo') Game.player.ammo.shotgun += 5;
      else if (kind === 'vest') Game.player.armor = Math.min(100, Game.player.armor + 25);
      else if (kind === 'snitch') Game.addCalenton(-2);
      AudioEngine.playCash();
      showToast('🛒 Comprado');
      openMarketModal();
    }

    function openPauseModal() {
      const p = Game.player;
      const conq = Game.turfCorners.filter(c => c.conquered).length;
      const mission = Game.campaignStep < Game.campaignMissions.length ? Game.campaignMissions[Game.campaignStep].hudText : 'CAMPAÑA COMPLETADA';
      openModal(
        '⏸ PAUSA · BARNA \'84',
        `<div class="mono" style="font-size:12px; line-height:1.7;">
           ${Game.getChar().name}<br>
           NIVEL ${Game.getLevel()} · RESPETO ${Math.floor(p.respect)} · PUNTOS LIBRES ${p.statPoints}<br>
           ${mission}<br>BELLVITGE: ${conq}/3 esquinas · Autoguardado cada 12 s
         </div>
         <div style="margin-top:10px; font-size:12px;">🔊 Volumen
           <input type="range" min="0" max="100" value="${Math.round(AudioEngine.volume * 100)}" oninput="AudioEngine.setVolume(this.value / 100)" style="width:55%; vertical-align:middle; touch-action:none;" />
         </div>
         <div class="mono" style="font-size:10px; margin-top:8px; color:#a8a29e; line-height:1.5;">
           PC: WASD/Flechas · E acción (mantén) · Espacio golpear/derrape · Q/1-4 armas · R radio · H claxon · M mapa · Esc pausa
         </div>`,
        `
          <button class="btn-84 btn-green" onclick="closeModal()">▶ CONTINUAR</button>
          <button class="btn-84 btn-blue" onclick="Game.saveGame(false)">💾 Guardar ahora</button>
          <button class="btn-84" onclick="AudioEngine.toggle(); openPauseModal();">${AudioEngine.enabled ? '🔊 Sonido: ON (pulsa para silenciar)' : '🔇 Sonido: OFF (pulsa para activar)'}</button>
          <button class="btn-84" onclick="AudioEngine.vibrate = !AudioEngine.vibrate; vibe(40); openPauseModal();">📳 Vibración: ${AudioEngine.vibrate ? 'ON' : 'OFF'}</button>
          <button class="btn-84 btn-red" onclick="resetSave(this)">🗑 Borrar partida y reiniciar</button>
        `
      );
    }

    function resetSave(btn) {
      if (!btn.dataset.sure) {
        btn.dataset.sure = '1';
        btn.textContent = '⚠ PULSA OTRA VEZ PARA BORRAR TODO';
        return;
      }
      try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
      location.reload();
    }

    function openBillarModal() {
      const char = Game.getChar();
      const statKeys = [
        { k: 'mana', label: 'Maña (Puenteo)' },
        { k: 'sigilo', label: 'Sigilo (Menos Chivatos)' },
        { k: 'volante', label: 'Volante (Velocidad/Giro)' },
        { k: 'chuleria', label: 'Chulería (Atracos)' },
        { k: 'aguante', label: 'Aguante (Vida/Daño)' }
      ];
      const rpgButtons = statKeys.map(st => {
        const cur = char.stats[st.k];
        const cost = Game.player.statPoints > 0 ? 0 : cur * 120;
        return cur < 10
          ? `<button class="btn-84 btn-amber" style="font-size:11px;" onclick="upgradeRpgStat('${st.k}', ${cost})">⬆️ ${st.label}: ${cur}→${cur + 1} (${cost === 0 ? 'GRATIS · 1 punto' : cost + ' PTA'})</button>`
          : `<button class="btn-84" disabled style="font-size:11px; opacity:0.5;">★ ${st.label}: MAX (10)</button>`;
      }).join('');

      openModal(
        'BILLARES Y RECREATIVAS "EL RECREO"',
        `Entrena atributos RPG de <strong>${char.name}</strong> o compra equipo para dar palos.<br><span class="mono" style="color:#fde047;">NIVEL ${Game.getLevel()} · Puntos libres: ${Game.player.statPoints}</span>`,
        `
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">${rpgButtons}</div>
          <hr style="border-color:#3f3832; margin:4px 0;" />
          <button class="btn-84" onclick="buyGear('shotgun')">🔫 +8 Cartuchos Recortada (150 PTA)</button>
          <button class="btn-84" onclick="buyGear('molotov')">🍾 +3 Cócteles Molotov (180 PTA)</button>
          <button class="btn-84" onclick="buyGear('armor')">🧥 Chupa de cuero reforzada +50 Blindaje (200 PTA)</button>
          <button class="btn-84 btn-green" onclick="hireEscort()">🤝 Reclutar Colega armado de escolta (350 PTA)</button>
          <button class="btn-84 btn-amber" onclick="openGamesModal('billar')">🎱 Jugar: billar y dardos (apuestas)</button>
        `
      );
    }

    function upgradeRpgStat(statKey, cost) {
      const char = Game.getChar();
      if (char.stats[statKey] >= 10) return;
      if (cost === 0) {
        if (Game.player.statPoints <= 0) return;
        Game.player.statPoints--;
      } else {
        if (Game.player.pelas < cost) return showToast(`Necesitas ${cost} PTA`);
        Game.player.pelas -= cost;
      }
      char.stats[statKey]++;
      if (statKey === 'aguante') {
        Game.player.maxHp += 10;
        Game.player.hp += 10;
      }
      AudioEngine.playCash();
      showToast(`⬆️ ¡Atributo ${statKey.toUpperCase()} subido a ${char.stats[statKey]}/10!`);
      openBillarModal();
    }

    function buyGear(item) {
      if (item === 'shotgun') {
        if (Game.player.pelas < 150) return showToast('Necesitas 150 PTA');
        Game.player.pelas -= 150; Game.player.ammo.shotgun += 8; Game.selectWeapon(2);
      } else if (item === 'molotov') {
        if (Game.player.pelas < 180) return showToast('Necesitas 180 PTA');
        Game.player.pelas -= 180; Game.player.ammo.molotov += 3; Game.selectWeapon(3);
      } else if (item === 'armor') {
        if (Game.player.pelas < 200) return showToast('Necesitas 200 PTA');
        Game.player.pelas -= 200; Game.player.armor = Math.min(100, Game.player.armor + 50);
      }
      AudioEngine.playCash();
      showToast('Equipo comprado');
      closeModal();
    }

    function hireEscort() {
      if (Game.player.pelas < 350) return showToast('Necesitas 350 PTA');
      Game.player.pelas -= 350;
      Game.peds.push({
        id: 'escort_' + Date.now(), role: 'bodyguard', charRole: 'quinqui',
        x: Game.player.x + 28, y: Game.player.y, angle: 0, walkPhase: 0,
        hp: 120, maxHp: 120, moveTimer: 0, shootCd: 0
      });
      AudioEngine.playCash();
      showToast('🤝 ¡Un Colega armado te cubre las espaldas!');
      closeModal();
    }

    function openCorruptBarModal() {
      const char = Game.getChar();
      const discount = char.id === 'paco' ? 0.5 : 1.0;
      const cost = Math.round(600 * discount);

      let campaignAction = '';
      if (Game.campaignStep === 0) {
        campaignAction = `<button class="btn-84 btn-amber" onclick="checkCampaignM1()">🕵️ MISIÓN 1: Entregar coche civil a Vargas</button>`;
      } else if (Game.campaignStep === 1) {
        campaignAction = `<button class="btn-84 btn-amber" onclick="checkCampaignM2()">💊 MISIÓN 2: Entregar alijo de farmacia a Vargas</button>`;
      }

      openModal(
        'BAR "EL CHATO" — INSPECTOR VARGAS',
        `<div style="display:flex;gap:10px;align-items:center;margin-bottom:8px"><img src="${MGI_SRC.bar_vargas}" style="width:84px;height:84px;border-radius:8px;border:2px solid #b45309;object-fit:cover"><div>El Inspector Vargas controla las patrullas del Centro.</div></div>${Game.campaignStep < 2 ? `<br><strong style="color:#fde047;">${Game.campaignMissions[Game.campaignStep].brief}</strong>` : ''}`,
        `
          ${campaignAction}
          <button class="btn-84 btn-green" onclick="bribeInspector(${cost})"><img src="${MGI_SRC.ic_mordida}" style="height:22px;vertical-align:middle"> Mordida: Limpia Calentón a 0 + 45s Vista Gorda (${cost} PTA)</button>
          <button class="btn-84" onclick="buyTip()"><img src="${MGI_SRC.ic_soplo}" style="height:22px;vertical-align:middle"> Comprar soplo de furgón (+450 PTA limpias) — 150 PTA</button>
          <button class="btn-84 btn-amber" onclick="openGamesModal('bar')"><img src="${MGI_SRC.ic_recre}" style="height:22px;vertical-align:middle"> Recreativos: pulso y tragaperras</button>
        `
      );
    }

    function checkCampaignM1() {
      const near = Game.vehicles.filter(v =>
        (v.specKey === 'r5copa' || v.specKey === 'dyane6') && v !== Game.player.inVehicle &&
        Math.hypot(v.x - 1440, v.y - 980) < 190
      );
      if (!near.length) {
        return showToast('Aparca un Renault 5 o Dyane 6 junto a la puerta del bar');
      }
      const civilCar = near.find(v => v.hp >= v.maxHp * 0.7);
      if (!civilCar) {
        return showToast('Vargas lo quiere sin rasguños: ese coche está hecho polvo');
      }
      Game.vehicles = Game.vehicles.filter(v => v !== civilCar);
      Game.player.pelas += 800;
      Game.addRespect(60);
      Game.campaignStep = 1;
      AudioEngine.playCash();
      openCampaignModal(Game.campaignMissions[1]);
    }

    function checkCampaignM2() {
      if (!Game.hasPharmacyStash) {
        return showToast('Primero atraca la Farmacia de Guardia del Centro');
      }
      Game.hasPharmacyStash = false;
      Game.campaignStep = 2;
      closeModal();
      // BETRAYAL AMBUSH!
      Game.player.immunityTimer = 0;
      Game.addCalenton(4);
      Game.spawnPoliceResponse(4);
      Game.triggerPoliceRadio('¡ATENCIÓN TODAS LAS UNIDADES! El sospechoso está saliendo de Bar El Chato. ¡A por él!');
      openCampaignModal(Game.campaignMissions[2]);
    }

    function bribeInspector(cost) {
      if (Game.player.pelas < cost) return showToast(`Necesitas ${cost} PTA`);
      Game.player.pelas -= cost;
      Game.player.calenton = 0;
      Game.player.immunityTimer = 45;
      Game.vehicles = Game.vehicles.filter(v => !v.isPoliceAI);
      Game.roadblocks = [];
      AudioEngine.updateSiren(false);
      AudioEngine.playCash();
      showToast('🕶️ Sobre entregado: 45s de inmunidad policial');
      closeModal();
    }

    function buyTip() {
      if (Game.player.pelas < 150) return showToast('Necesitas 150 PTA');
      Game.player.pelas += 450;
      AudioEngine.playCash();
      showToast('💼 Soplo cobrado: +450 PTA');
      closeModal();
    }

