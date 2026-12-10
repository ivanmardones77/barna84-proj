    const SAVE_KEY = 'barna84_save_v2';
    function hasSave() { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } }
    function vibe(ms) { if (AudioEngine.vibrate && navigator.vibrate) { try { navigator.vibrate(ms); } catch (e) {} } }

    const WORLD_SIZE = 2592; // ciudad: 27 tiles de ancho
    const WORLD_H = 3840; // 40 tiles de alto: Besòs, Paralelo, Bellvitge, Raval y Port
    const WORLD_X0 = -1536, WORLD_X1 = WORLD_SIZE + 1536; // montaña (izq.) y playa (der.)
    const shoreX = (y) => 3720 + 70 * Math.sin(y / 170) + 40 * Math.sin(y / 61 + 1.3);
    const TILE_SIZE = 96;

    const PROTAGONISTS = [
      {
        id: 'angel',
        name: 'ÁNGEL "EL CHISPAS"',
        role: 'Piloto y Mecánico',
        maxHp: 115,
        armor: 50,
        stats: { mana: 8, sigilo: 4, volante: 9, chuleria: 5, aguante: 5 },
        perkTitle: 'Manos de Seda al Volante',
        perkDesc: 'Puentea coches en 0.6s sin alarma y exprime el SEAT 1430 al máximo.'
      },
      {
        id: 'merche',
        name: 'MERCHE "LA GATA"',
        role: 'Infiltradora del Raval',
        maxHp: 100,
        armor: 40,
        stats: { mana: 9, sigilo: 9, volante: 4, chuleria: 6, aguante: 3 },
        perkTitle: 'Dedos Largos (+25% Botín)',
        perkDesc: 'Saca un 25% más de Pelas en atracos/tirones y pasa desapercibida.'
      },
      {
        id: 'toni',
        name: 'TONI "EL TORO"',
        role: 'Cabecilla de Bloque',
        maxHp: 155,
        armor: 80,
        stats: { mana: 2, sigilo: 2, volante: 5, chuleria: 9, aguante: 9 },
        perkTitle: '¡Al Suelo, Copón!',
        perkDesc: 'Intimida cajeros a velocidad récord y arrasa en cuerpo a cuerpo.'
      },
      {
        id: 'paco',
        name: 'PACO "EL BOTAS"',
        role: 'Químico y Contacto',
        maxHp: 105,
        armor: 45,
        stats: { mana: 7, sigilo: 6, volante: 3, chuleria: 7, aguante: 4 },
        perkTitle: 'Agenda de Contactos',
        perkDesc: 'Enfría el Calentón policial al doble de velocidad y descuentos con Vargas.'
      }
    ];

    const VEHICLES = {
      seat1430: {
        name: 'SEAT 1430 FU', sprite: 'seat1430_red',
        w: 58, h: 29, accel: 245, maxSpeed: 345, turn: 2.8, grip: 0.88, driftGrip: 0.955,
        maxHp: 170, isGangCar: true, isCivilian: false, isPolice: false
      },
      r5copa: {
        name: 'Renault 5 Copa', sprite: 'r5copa',
        w: 48, h: 27, accel: 235, maxSpeed: 325, turn: 3.1, grip: 0.84, driftGrip: 0.93,
        maxHp: 135, isGangCar: false, isCivilian: true, isPolice: false
      },
      dyane6: {
        name: 'Citroën Dyane 6', sprite: 'dyane6',
        w: 56, h: 27, accel: 175, maxSpeed: 240, turn: 2.5, grip: 0.86, driftGrip: 0.92,
        maxHp: 155, isGangCar: false, isCivilian: true, isPolice: false
      },
      vespino: {
        name: 'Vespino ALX', sprite: 'vespino',
        w: 38, h: 18, accel: 230, maxSpeed: 295, turn: 3.45, grip: 0.85, driftGrip: 0.91,
        maxHp: 95, isGangCar: false, isCivilian: true, isPolice: false
      },
      avia: {
        name: 'Furgoneta Ebro', sprite: 'avia',
        w: 66, h: 32, accel: 180, maxSpeed: 260, turn: 2.1, grip: 0.87, driftGrip: 0.93,
        maxHp: 280, isGangCar: false, isCivilian: false, isPolice: false
      },
      panda: {
        name: 'SEAT Panda Urbana', sprite: 'panda_urbana',
        w: 46, h: 25, accel: 220, maxSpeed: 300, turn: 2.95, grip: 0.86, driftGrip: 0.93,
        maxHp: 130, isGangCar: false, isCivilian: false, isPolice: true
      },
      zeta: {
        name: 'Policía Nacional Zeta', sprite: 'horizon_zeta',
        w: 58, h: 29, accel: 240, maxSpeed: 335, turn: 2.8, grip: 0.87, driftGrip: 0.94,
        maxHp: 175, isGangCar: false, isCivilian: false, isPolice: true
      },
      taxi: { name: 'Taxi Barcelona', sprite: 'taxi', w: 59, h: 27, accel: 225, maxSpeed: 310, turn: 2.9, grip: 0.86, driftGrip: 0.93, maxHp: 150, isGangCar: false, isCivilian: true, isPolice: false },
      familiar: { name: 'Familiar Ranchera', sprite: 'familiar', w: 47, h: 24, accel: 195, maxSpeed: 270, turn: 2.6, grip: 0.86, driftGrip: 0.92, maxHp: 160, isGangCar: false, isCivilian: true, isPolice: false },
      santana: { name: 'Santana 4x4', sprite: 'santana', w: 57, h: 27, accel: 210, maxSpeed: 290, turn: 2.6, grip: 0.9, driftGrip: 0.94, maxHp: 210, isGangCar: true, isCivilian: false, isPolice: false },
      lechera: { name: 'Furgón Lechera', sprite: 'lechera', w: 61, h: 30, accel: 175, maxSpeed: 250, turn: 2.1, grip: 0.87, driftGrip: 0.93, maxHp: 290, isGangCar: false, isCivilian: false, isPolice: true },
      ambulancia: { name: 'Ambulancia Cruz Roja', sprite: 'ambulancia', w: 58, h: 27, accel: 215, maxSpeed: 300, turn: 2.6, grip: 0.86, driftGrip: 0.93, maxHp: 190, isGangCar: false, isCivilian: false, isPolice: false },
      blindado: { name: 'Furgón Blindado', sprite: 'blindado', w: 61, h: 30, accel: 165, maxSpeed: 235, turn: 2.0, grip: 0.88, driftGrip: 0.93, maxHp: 420, isGangCar: false, isCivilian: false, isPolice: false },
      derbi: { name: 'Derbi Variant', sprite: 'derbi', w: 42, h: 17, accel: 240, maxSpeed: 305, turn: 3.5, grip: 0.85, driftGrip: 0.91, maxHp: 90, isGangCar: false, isCivilian: true, isPolice: false },
      bultaco: { name: 'Bultaco Sherpa', sprite: 'bultaco', w: 44, h: 19, accel: 250, maxSpeed: 315, turn: 3.4, grip: 0.85, driftGrip: 0.91, maxHp: 95, isGangCar: false, isCivilian: true, isPolice: false },
      montesa: { name: 'Montesa Cota', sprite: 'montesa', w: 44, h: 20, accel: 255, maxSpeed: 320, turn: 3.4, grip: 0.85, driftGrip: 0.91, maxHp: 95, isGangCar: false, isCivilian: true, isPolice: false },
      moto_poli: { name: 'Moto Policía', sprite: 'moto_poli', w: 42, h: 18, accel: 260, maxSpeed: 330, turn: 3.4, grip: 0.86, driftGrip: 0.92, maxHp: 100, isGangCar: false, isCivilian: false, isPolice: true }
    };

    const WEAPON_NAMES = ['CADENA', 'NAVAJA', 'RECORTADA', 'MOLOTOV'];

    let selectedCharIdx = 0;
    function getSavedPortrait(charId) {
      let v = null; try { v = localStorage.getItem('nb3_portrait_' + charId); } catch (e) {}
      return v || (typeof CharArt !== 'undefined' && CharArt.on && CharArt.portraits[charId]) || null;
    }

    function renderCharCards() {
      const grid = document.getElementById('charSelectGrid');
      const fallbackIcons = { angel: '🔧', merche: '🗝️', toni: '⛓️', paco: '🧪' };
      grid.innerHTML = PROTAGONISTS.map((c, i) => {
        const pips = (n) => Array.from({ length: 10 }, (_, k) => `<span class="pip ${k < n ? 'on' : ''}"></span>`).join('');
        const portraitUrl = getSavedPortrait(c.id);
        const portraitHtml = portraitUrl
          ? `<img src="${portraitUrl}" alt="${c.name}" />`
          : `<div style="text-align:center;">
               <div style="font-size:42px; filter:drop-shadow(0 4px 6px rgba(0,0,0,0.8));">${fallbackIcons[c.id]}</div>
               <div class="mono" style="font-size:10px; color:#a8a29e; margin-top:4px;">SUBE RETRATO NB3</div>
             </div>`;

        return `
          <div class="char-card ${i === selectedCharIdx ? 'selected' : ''}" onclick="pickChar(${i})">
            <div>
              <div class="arcade-portrait-box">
                <span class="arcade-p1-badge">P${i + 1} SELECT</span>
                <label onclick="event.stopPropagation()" style="position:absolute; top:5px; right:5px; z-index:3; background:rgba(15,23,42,0.88); border:1px solid #38bdf8; color:#bae6fd; font-size:10px; font-weight:700; padding:2px 6px; border-radius:3px; cursor:pointer;">
                  📷 Retrato
                  <input type="file" accept="image/*" style="display:none;" onchange="SpriteAtlas.importPortrait('${c.id}', this.files[0])" />
                </label>
                ${portraitHtml}
                <div class="arcade-nameplate">
                  <div style="color:#ffb703; font-weight:700; font-size:13px; line-height:1.1;">${c.name}</div>
                  <div class="mono" style="color:#d6d3d1; font-size:10px;">BARCELONA · ${c.maxHp} HP</div>
                </div>
              </div>

              <div class="stat-row"><span>MAÑA</span><div>${pips(c.stats.mana)}</div></div>
              <div class="stat-row"><span>SIGILO</span><div>${pips(c.stats.sigilo)}</div></div>
              <div class="stat-row"><span>VOLANTE</span><div>${pips(c.stats.volante)}</div></div>
              <div class="stat-row"><span>CHULERÍA</span><div>${pips(c.stats.chuleria)}</div></div>
              <div class="stat-row"><span>AGUANTE</span><div>${pips(c.stats.aguante)}</div></div>
            </div>

            <div style="margin-top:7px; padding-top:5px; border-top:1px solid #3f3832; font-size:11px;">
              <div style="color:#fde047; font-weight:700;">★ ${c.perkTitle}</div>
              <div style="color:#d6d3d1;">${c.perkDesc}</div>
            </div>
          </div>
        `;
      }).join('');
    }

    function pickChar(i) { selectedCharIdx = i; renderCharCards(); }

    function launchGame(cont) {
      document.getElementById('titleScreen').style.display = 'none';
      document.getElementById('topHud').style.display = 'flex';
      const isTouch = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || ('ontouchstart' in window);
      document.getElementById('touchControls').style.display = isTouch ? 'block' : 'none';
      window.focus();
      AudioEngine.init();
      Game.init(selectedCharIdx);
      if (cont && Game.loadGame()) {
        showToast(`⏵ Partida cargada · ${Game.getChar().name} · NV ${Game.getLevel()}`);
      } else {
        showToast(`¡A la calle, ${PROTAGONISTS[selectedCharIdx].name}!`);
      }
    }

    function toggleTouchHud() {
      const tc = document.getElementById('touchControls');
      tc.style.display = (tc.style.display === 'none' || !tc.style.display) ? 'block' : 'none';
    }

    function toggleFullScreen() {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
      else document.exitFullscreen().catch(() => {});
    }

    /**
     * ============================================================================
     * 4. ANDROID MULTI-TOUCH JOYSTICK & SMART CONTEXT ACTION BUTTON
     * ============================================================================
     */
