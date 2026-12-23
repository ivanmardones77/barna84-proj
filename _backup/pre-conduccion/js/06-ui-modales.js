    // Avisos en cola: antes cada aviso pisaba al anterior y se perdian. Ahora se muestran uno tras otro (max. 3 en espera,
    // los mas recientes), sin repetir el mismo texto seguido, y se acortan si hay cola para no tapar la accion.
    let toastTimer = null, toastCur = null; const toastQ = [];
    function toastNext() {
      const el = document.getElementById('toastBanner'); if (!el) return;
      if (!toastQ.length) { toastCur = null; el.style.opacity = '0'; return; }
      toastCur = toastQ.shift(); el.innerHTML = conIconos(toastCur.replace(/</g, '&lt;')); el.style.opacity = '1';
      clearTimeout(toastTimer); toastTimer = setTimeout(toastNext, toastQ.length ? 1500 : 2800);
    }
    function showToast(msg) {
      const el = document.getElementById('toastBanner'); if (!el) return;
      if (msg === toastCur) { clearTimeout(toastTimer); toastTimer = setTimeout(toastNext, toastQ.length ? 1500 : 2800); return; }
      if (toastQ.length && toastQ[toastQ.length - 1] === msg) return;
      toastQ.push(msg); if (toastQ.length > 3) toastQ.splice(0, toastQ.length - 3);
      if (!toastCur) toastNext();
    }

    // Cartel al caer: TRINCADO (con la policía detrás) o AL HOSPITAL. Se quita solo o tocando.
    function cartelCaida(preso, pago) {
      let el = document.getElementById('cartelCaida');
      if (!el) { el = document.createElement('div'); el.id = 'cartelCaida'; el.onclick = () => el.classList.remove('on'); document.body.appendChild(el); }
      el.className = preso ? 'preso' : 'hospital';
      el.innerHTML = `<b>${preso ? 'TRINCADO' : 'AL HOSPITAL'}</b><span>${preso ? 'Una noche en el calabozo de Via Laietana' : 'Te recogen de la acera y te cosen sin preguntar'}</span><i>${pago ? `${preso ? 'FIANZA' : 'FACTURA'} · ${pago.toLocaleString('es-ES')} PTA` : 'SIN UN DURO: TE SUELTAN POR PENA'}</i>`;
      void el.offsetWidth; el.classList.add('on'); AudioEngine.playOneShot(preso ? 196 : 262, 'sawtooth', 0.9, 0.05, preso ? 98 : 131);
      clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 3200);
    }
    // Abandonar un minijuego: el primer toque pregunta en el propio botón y el segundo (antes de 2,5 s) confirma.
    function dosToques(b, si) {
      if (b._sure) { clearTimeout(b._sure); b._sure = 0; b.textContent = b._txt; return si(); }
      b._txt = b.textContent; b.textContent = '¿SEGURO? TOCA OTRA VEZ'; b._sure = setTimeout(() => { b._sure = 0; b.textContent = b._txt; }, 2500);
    }
    function openModal(title, bodyHtml, actionsHtml) {
      document.getElementById('modalTitle').innerHTML = conIconos(title);
      document.getElementById('modalBody').innerHTML = conIconos(bodyHtml);
      document.getElementById('modalActions').innerHTML = conIconos(actionsHtml);
      document.getElementById('modalOverlay').style.display = 'flex';
    }

    function closeModal() {
      document.getElementById('modalOverlay').style.display = 'none';
      window.focus();
    }

    function openCampaignModal(mission) {
      openModal(
        mission.title,
        `<p style="font-size:14px;">${mission.brief}</p>`,
        `<button class="btn-84 btn-green" onclick="closeModal()">▶ ¡EN MARCHA!</button>`
      );
    }

    function openNB3Modal() {
      if (!SpriteAtlas.tex.seat1430_red) SpriteAtlas.init();
      openModal(
        '🍌 NB3 ART STUDIO — SPRITES Y PACK PORTABLE (.JSON)',
        `
          <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:10px;">
            <button class="btn-84 btn-green" style="font-size:11px; flex:1;" onclick="SpriteAtlas.exportGamePackJSON()">
              📦 EXPORTAR PACK + PARTIDA (.JSON)
            </button>
            <label class="btn-84 btn-blue" style="font-size:11px; flex:1;">
              📥 IMPORTAR PACK (.JSON)
              <input type="file" accept=".json,application/json" style="display:none;" onchange="SpriteAtlas.importGamePackJSON(this.files[0])" />
            </label>
          </div>

          <div class="nb3-section">
            <div class="nb3-section-header">
              <strong style="color:#ffb703; font-size:12px;">1. HOJA VEHÍCULOS (2x2 Magenta)</strong>
              <label class="btn-84 btn-green" style="padding:4px 8px; font-size:11px;">
                🚗 SUBIR HOJA
                <input type="file" accept="image/*" style="display:none;" onchange="SpriteAtlas.importVehicles2x2(this.files[0])" />
              </label>
            </div>
            <div class="nb3-preview-grid">
              <div class="nb3-preview-slot"><canvas id="prev_seat1430_red"></canvas>SEAT 1430</div>
              <div class="nb3-preview-slot"><canvas id="prev_horizon_zeta"></canvas>ZETA POL.</div>
              <div class="nb3-preview-slot"><canvas id="prev_vespino"></canvas>VESPINO</div>
              <div class="nb3-preview-slot"><canvas id="prev_avia"></canvas>FURGO EBRO</div>
            </div>
          </div>

          <div class="nb3-section">
            <div class="nb3-section-header">
              <strong style="color:#4ade80; font-size:12px;">2. HOJA TEJADOS EDIFICIOS (2x2 Magenta)</strong>
              <label class="btn-84 btn-green" style="padding:4px 8px; font-size:11px;">
                🏢 SUBIR HOJA
                <input type="file" accept="image/*" style="display:none;" onchange="SpriteAtlas.importBuildings2x2(this.files[0])" />
              </label>
            </div>
            <div class="nb3-preview-grid">
              <div class="nb3-preview-slot"><canvas id="prev_roof_pharmacy"></canvas>FARMACIA</div>
              <div class="nb3-preview-slot"><canvas id="prev_roof_billar"></canvas>BILLARES</div>
              <div class="nb3-preview-slot"><canvas id="prev_roof_bank"></canvas>BANCO</div>
              <div class="nb3-preview-slot"><canvas id="prev_roof_safehouse"></canvas>PISO FRANCO</div>
            </div>
          </div>

          <div class="nb3-section">
            <div class="nb3-section-header">
              <strong style="color:#38bdf8; font-size:12px;">3. HOJA SUELOS / TILESET (2x2 Sin Costuras)</strong>
              <label class="btn-84 btn-blue" style="padding:4px 8px; font-size:11px;">
                🛣️ SUBIR HOJA
                <input type="file" accept="image/*" style="display:none;" onchange="SpriteAtlas.importGround2x2(this.files[0])" />
              </label>
            </div>
            <div class="nb3-preview-grid">
              <div class="nb3-preview-slot"><canvas id="prev_tile_road_v"></canvas>ASFALTO</div>
              <div class="nb3-preview-slot"><canvas id="prev_tile_panot"></canvas>PANOT BCN</div>
              <div class="nb3-preview-slot"><canvas id="prev_tile_descampado"></canvas>DESCAMPADO</div>
              <div class="nb3-preview-slot"><canvas id="prev_tile_crosswalk"></canvas>PASO CEBRA</div>
            </div>
          </div>

          <div class="nb3-section">
            <div class="nb3-section-header">
              <strong style="color:#f472b6; font-size:12px;">4. HOJA MOBILIARIO URBANO (Magenta)</strong>
              <label class="btn-84 btn-amber" style="padding:4px 8px; font-size:11px;">
                ☎️ SUBIR HOJA
                <input type="file" accept="image/*" style="display:none;" onchange="SpriteAtlas.importPropsSheet(this.files[0])" />
              </label>
            </div>
            <div class="nb3-preview-grid">
              <div class="nb3-preview-slot"><canvas id="prev_prop_booth"></canvas>CABINA</div>
              <div class="nb3-preview-slot"><canvas id="prev_prop_dumpster_2"></canvas>CONTENEDOR</div>
              <div class="nb3-preview-slot"><canvas id="prev_prop_barrier"></canvas>VALLA OBRA</div>
              <div class="nb3-preview-slot"><canvas id="prev_prop_kiosk"></canvas>QUIOSCO</div>
            </div>
          </div>

          <div class="nb3-section" style="margin-bottom:0;">
            <div class="nb3-section-header">
              <strong style="color:#facc15; font-size:12px;">5. HOJA PERSONAJES ANIMADOS (4x4 Magenta)</strong>
              <label class="btn-84 btn-amber" style="padding:4px 8px; font-size:11px;">
                🏃 SUBIR HOJA
                <input type="file" accept="image/*" style="display:none;" onchange="SpriteAtlas.importChars4x4(this.files[0])" />
              </label>
            </div>
            <div class="nb3-preview-grid">
              <div class="nb3-preview-slot"><canvas id="prev_char_quinqui_1"></canvas>QUINQUI</div>
              <div class="nb3-preview-slot"><canvas id="prev_char_rival_1"></canvas>BANDA RIVAL</div>
              <div class="nb3-preview-slot"><canvas id="prev_char_police_1"></canvas>POLICÍA</div>
              <div class="nb3-preview-slot"><canvas id="prev_char_civil_1"></canvas>PEATÓN</div>
            </div>
          </div>
        `,
        `
          <button class="btn-84 btn-red" style="font-size:11px;" onclick="SpriteAtlas.clearAllSavedNB3()">
            🗑️ Restaurar Todos los Gráficos por Defecto
          </button>
        `
      );
      setTimeout(renderNB3Previews, 30);
    }

    function renderNB3Previews() {
      const keys = [
        'seat1430_red', 'horizon_zeta', 'vespino', 'avia',
        'roof_pharmacy', 'roof_billar', 'roof_bank', 'roof_safehouse',
        'tile_road_v', 'tile_panot', 'tile_descampado', 'tile_crosswalk',
        'prop_booth', 'prop_dumpster_2', 'prop_barrier', 'prop_kiosk',
        'char_quinqui_1', 'char_rival_1', 'char_police_1', 'char_civil_1'
      ];
      keys.forEach(key => {
        const c = document.getElementById('prev_' + key);
        const tex = SpriteAtlas.tex[key];
        if (!c || !tex) return;
        c.width = tex.width; c.height = tex.height;
        const ctx = c.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, c.width, c.height);
        ctx.drawImage(tex, 0, 0);
      });
    }

    function openBoothModal(booth) {
      openModal(
        booth.title,
        `<p>${booth.desc}</p><p><strong>Destino:</strong> ${booth.targetLabel} · <strong>Pago:</strong> ${booth.reward} PTA</p>`,
        `<button class="btn-84 btn-green" onclick="acceptBooth('${booth.id}')">📞 ACEPTAR ENCARGO (${booth.timeLimit || 50}s)</button>`
      );
    }

    function acceptBooth(id) {
      const b = Game.booths.find(x => x.id === id);
      if (!b || Game.player.activeMission) return closeModal();
      b.ringing = false;
      b.respawn = 70;
      Game.player.activeMission = { type: b.type || 'delivery', targetX: b.targetX, targetY: b.targetY, reward: b.reward, timeLeft: b.timeLimit || 50, kills: 0, need: b.need || 0 };
      showToast(b.type === 'hunt' ? `Sigue la flecha hasta ${b.targetLabel}` : `Sigue la flecha verde hasta ${b.targetLabel}`);
      closeModal();
    }

    function openSafehouseModal() {
      const btns = PROTAGONISTS.map((c, idx) => `
        <button class="btn-84 ${Game.player.charIdx === idx ? 'btn-green' : ''}" onclick="switchChar(${idx})">
          ${Game.player.charIdx === idx ? '✔ EN ACTIVO:' : 'Relevar por'} ${c.name}
        </button>
      `).join('');

      openModal(
        'PISO FRANCO · GUARIDA DEL BESÒS',
        'Recupera salud, repinta tu coche para camuflarlo en Bellvitge o cambia de miembro de la banda.',
        `
          <button class="btn-84 btn-green" onclick="doRest()">🍾 Descansar: Salud 100% y -1 placa Calentón (Gratis)</button>
          <button class="btn-84" onclick="doRepaint()">🎨 Repintar coche cercano + camuflaje rival (500 PTA)</button>
          ${btns}
        `
      );
    }

    function doRest() {
      Game.player.hp = Game.player.maxHp;
      Game.addCalenton(-1);
      AudioEngine.playCash();
      showToast('Salud al 100%');
      closeModal();
    }

    function doRepaint() {
      if (Game.player.pelas < 500) return showToast('Necesitas 500 PTA');
      let nearest = null, minD = 180;
      Game.vehicles.forEach(v => {
        const d = Math.hypot(v.x - Game.player.x, v.y - Game.player.y);
        if (d < minD) { minD = d; nearest = v; }
      });
      if (!nearest) return showToast('Aparca un coche junto a la puerta del Piso Franco');
      Game.player.pelas -= 500;
      nearest.hp = nearest.maxHp;
      nearest.repainted = true;
      if (nearest.specKey === 'seat1430') nearest.sprite = 'seat1430_blue';
      Game.player.calenton = 0;
      Game.roadblocks = [];
      AudioEngine.playCash();
      showToast('🎨 Coche repintado y limpio de búsqueda');
      closeModal();
    }

    function switchChar(idx) {
      const c = PROTAGONISTS[idx];
      Game.player.charIdx = idx;
      Game.player.maxHp = c.maxHp + (c.stats.aguante - 5) * 10;
      Game.player.hp = Game.player.maxHp;
      showToast(`Sales a la calle con ${c.name}`);
      openSafehouseModal();
    }

    const SELL_VALUES = { taxi: 650, limusina: 1800, basura: 600, familiar: 500, santana: 1100, lechera: 900, ambulancia: 800, blindado: 1500, derbi: 350, bultaco: 380, montesa: 400, moto_poli: 700, seat1430: 900, r5copa: 600, dyane6: 450, vespino: 300, avia: 700, panda: 1000, zeta: 1300 };

    function findSellableCar() {
      let best = null, minD = 260;
      Game.vehicles.forEach(v => {
        if (v.isPoliceAI || v.isCivilTraffic) return;
        const d = Math.hypot(v.x - Game.player.x, v.y - Game.player.y);
        if (d < minD) { minD = d; best = v; }
      });
      return best;
    }

    function carSellPrice(v) {
      const base = SELL_VALUES[v.specKey] || 400;
      const mult = Game.getChar().id === 'merche' ? 1.25 : 1.0;
      return Math.round(base * (0.4 + 0.6 * Math.max(0, v.hp) / v.maxHp) * (v.repainted ? 1.15 : 1) * mult);
    }

    function openMarketModal() {
      const car = findSellableCar();
      const sell = car
        ? `<button class="btn-84 btn-amber" onclick="sellCar('${car.id}')">🚗 Desguazar ${VEHICLES[car.specKey].name} (${carSellPrice(car)} PTA)</button>`
        : `<button class="btn-84" disabled style="opacity:.5;">🚗 Aparca un coche junto al mercado para desguazarlo</button>`;
      openModal(
        'ELS ENCANTS · MERCADO NEGRO',
        'Aquí nadie pregunta de dónde sale la mercancía. El precio del coche depende de su estado (¡y de si lo has repintado!).',
        `
          ${sell}
          <button class="btn-84 btn-green" onclick="sellLoot('encants')">👜 Vender botín de tirones (${Game.player.loot.length} objetos · ${Game.player.loot.reduce((a, o) => a + o.v, 0)} PTA)</button>
          <button class="btn-84" onclick="marketBuy('snitch')">🤫 Pagar al soplón: -2 Calentón (220 PTA)</button>
        `
      );
    }

