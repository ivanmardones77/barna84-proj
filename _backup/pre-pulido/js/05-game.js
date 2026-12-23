    const Game = {
      canvas: null,
      ctx: null,
      lightCanvas: null,
      lightCtx: null,

      timeOfDay: 'DAY',
      darkness: 0,
      clock: 0,
      weather: 'CLEAR',
      rainAmt: 0,
      weatherTimer: 90,
      damageFlash: 0,
      crashCd: 0,
      saveTimer: 0,
      camera: { x: 470, y: 545, zoom: 1.0, shake: 0 },
      hitstop: 0,
      tick: 0,
      fullMapOpen: false,

      keys: {},
      mouse: { x: 0, y: 0, worldX: 0, worldY: 0, active: false },

      // 4-Mission Chained Campaign with Corrupt Inspector Vargas
      campaignStep: 0, // 0: M1, 1: M2, 2: M3 Ambush, 3: M4 Bank, 4: Completed
      campaignMissions: [
        {
          id: 1, title: 'MISIÓN 1: EL ENCARGO DISCRETO',
          brief: 'Vargas te espera en Bar El Chato (Centro). Quiere que robes un coche civil discreto (Renault 5 o Dyane 6) sin rasguños y lo aparques junto a la puerta del bar.',
          hudText: 'M1: LLEVA COCHE CIVIL A BAR EL CHATO'
        },
        {
          id: 2, title: 'MISIÓN 2: RECETA ESPECIAL',
          brief: 'Bien hecho. Ahora entra en la Farmacia de Guardia del Centro, intimida al mancebo para sacar el alijo y tráelo de vuelta a Bar El Chato.',
          hudText: 'M2: ATRACA FARMACIA Y VUELVE A VARGAS'
        },
        {
          id: 3, title: 'MISIÓN 3: ¡ENCERRONA EN EL CHATO!',
          brief: '¡Vargas te ha vendido a los Zetas! Sal de ahí vivo, despista a las patrullas y refúgiate en tu Piso Franco de El Besòs.',
          hudText: 'M3: ¡TRAICIÓN! ESCAPA AL PISO FRANCO'
        },
        {
          id: 4, title: 'MISIÓN 4: EL GRAN PALO DE LA CAJA',
          brief: 'Hora de devolverle el golpe. Revienta la caja fuerte de la Caja de Ahorros del Centro y escapa del cerco policial hasta el Piso Franco.',
          hudText: 'M4: ROBA CAJA DE AHORROS Y ESCAPA'
        }
      ],
      hasPharmacyStash: false,
      hasBankLootM4: false,

      player: {
        x: 470,
        y: 545,
        vx: 0,
        vy: 0,
        angle: 0,
        walkPhase: 0,
        isMoving: false,
        hp: 115,
        maxHp: 115,
        armor: 50,
        pelas: 120,
        respect: 0,
        statPoints: 0,
        calenton: 0,
        immunityTimer: 0,
        charIdx: 0,
        inVehicle: null,
        steerVisual: 0,
        weaponIdx: 0,
        ammo: { shotgun: 0, molotov: 0 },
        inv: { palanca: 0, taladro: 0, pasamontanas: 0, botiquin: 0, cadena: 0, navaja: 0, recortada: 0 },
        loot: [],
        medCd: 0,
        attackCd: 0,
        minigame: null, // { type: 'hotwire'|'holdup'|'tag', target, progress, clerkAlert }
        activeMission: null
      },

      buildings: [],
      turfCorners: [],
      props: [],
      streetlights: [],
      booths: [],
      vehicles: [],
      peds: [],
      bullets: [],
      molotovs: [],
      fireZones: [],
      particles: [],
      popups: [],
      skidMarks: [],
      roadblocks: [],
      gore: [],
      corpses: [],
      stats: {},
      streak: 0, streakT: 0,
      popT: 0,
      neighborBarricades: [],

      roadTileCols: [2, 7, 12, 17, 22],
      roadTileRows: [2, 6, 11, 16, 21, 26, 31, 36],
      vacantLots: [
        { tx: 18, ty: 3, tw: 4, th: 3 },
        { tx: 3, ty: 12, tw: 4, th: 4 },
        { tx: 18, ty: 17, tw: 4, th: 4 }
      ],

      init(charIdx) {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.lightCanvas = document.createElement('canvas');
        this.lightCtx = this.lightCanvas.getContext('2d');

        SpriteAtlas.init();
        TouchInput.init();

        const char = PROTAGONISTS[charIdx];
        this.player.charIdx = charIdx;
        this.player.maxHp = char.maxHp + (char.stats.aguante - 5) * 10;
        this.player.hp = this.player.maxHp;
        this.player.armor = 0;

        this.buildWorld();
        this.buildExtras();
        this.bindInputs();
        this.resize();
        window.addEventListener('resize', () => this.resize());
        this.canvas.focus();
        this.syncTimeButton();
        this.updateHud();
        requestAnimationFrame((t) => this.loop(t));
      },

      cycleTimeOfDay() {
        const order = ['DAY', 'SUNSET', 'NIGHT', 'AUTO'];
        this.timeOfDay = order[(order.indexOf(this.timeOfDay) + 1) % order.length];
        this.syncTimeButton();
        const labels = {
          DAY: '☀️ DÍA SOLEADO EN BARCELONA',
          SUNSET: '🌅 ATARDECER DORADO EN EL EXTRARRADIO',
          NIGHT: '🌙 NOCHE EN BARNA (FAROS Y NEONES)',
          AUTO: '⏱ CICLO DÍA/NOCHE Y LLUVIA AUTOMÁTICOS'
        };
        showToast(labels[this.timeOfDay]);
      },

      syncTimeButton() {
        const btn = document.getElementById('btnTimeCycle');
        if (!btn) return;
        const map = { DAY: '☀️ DÍA', SUNSET: '🌅 TARDE', NIGHT: '🌙 NOCHE', AUTO: '⏱ AUTO' };
        btn.textContent = map[this.timeOfDay];
      },

      resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.lightCanvas.width = window.innerWidth;
        this.lightCanvas.height = window.innerHeight;
        this.ctx.imageSmoothingEnabled = false;
      },

      getChar() { return PROTAGONISTS[this.player.charIdx]; },

      getDistrictAt(x, y) {
        if (x < 0) return { id: 'friendly', name: 'TIBIDABO · MONTAÑA', color: '#86efac' };
        if (x > WORLD_SIZE) return { id: 'neutral', name: 'LA BARCELONETA · PLAYA', color: '#7dd3fc' };
        if (y < 820) return { id: 'friendly', name: 'EL BESÒS · ZONA AMIGA', color: '#4ade80' };
        if (y < 1600) return { id: 'neutral', name: 'EL PARALELO · CENTRO', color: '#ffb703' };

        // Check if player is inside a conquered Bellvitge turf corner
        const conqueredCorner = this.turfCorners.find(tc => tc.conquered && Math.hypot(x - tc.x, y - tc.y) < 340);
        if (conqueredCorner) {
          return { id: 'friendly', name: `${conqueredCorner.name} · CONQUISTADA`, color: '#4ade80' };
        }
        return { id: 'rival', name: 'BELLVITGE · ZONA RIVAL', color: '#f87171' };
      },

      buildWorld() {
        this.buildings = [
          // EL BESÒS / LA MINA (North)
          {
            id: 'piso_franco', type: 'safehouse', roofKey: 'roof_bloques',
            name: 'PISO FRANCO', neon: 'PISO FRANCO · GARAJE',
            tag: 'CURAR · REPINTAR · GUARIDA', x: 310, y: 310, w: 320, h: 210,
            wall: '#3d3124', roof: '#574634', neonColor: '#4ade80', doorX: 470, doorY: 545
          },
          {
            id: 'billares', type: 'billar', roofKey: 'roof_billar',
            name: 'BILLARES EL RECREO', neon: 'BILLARES EL RECREO',
            tag: 'SUBIR RPG · ESCOLTA · ARMAS', x: 790, y: 310, w: 340, h: 210,
            wall: '#38253d', roof: '#4e3454', neonColor: '#e879f9', doorX: 960, doorY: 545
          },
          {
            id: 'bloques_besos', type: 'decor', roofKey: 'roof_bloques',
            name: 'BLOQUES LA MINA', neon: 'LA MINA \'84',
            tag: 'BARRIO OBRERO', x: 1270, y: 310, w: 340, h: 210,
            wall: '#3f3b37', roof: '#57514c', neonColor: '#4ade80', doorX: null, doorY: null
          },

          // EL CENTRO / PARALELO (Middle)
          {
            id: 'farmacia_1', type: 'pharmacy', roofKey: 'roof_pharmacy',
            name: 'FARMACIA DE GUARDIA', neon: 'FARMACIA 24H',
            tag: 'ATRACAR (+700 PTA)', x: 310, y: 695, w: 320, h: 260,
            wall: '#193836', roof: '#244f4c', neonColor: '#22c55e', doorX: 470, doorY: 980, cooldown: 0
          },
          {
            id: 'banco_central', type: 'bank', roofKey: 'roof_bank',
            name: 'CAJA DE AHORROS', neon: 'CAJA DE AHORROS',
            tag: 'CAJA FUERTE (+3.200 PTA)', x: 790, y: 695, w: 340, h: 260,
            wall: '#3b3022', roof: '#544532', neonColor: '#facc15', doorX: 960, doorY: 980, cooldown: 0
          },
          {
            id: 'bar_chato', type: 'corrupt_bar', roofKey: 'roof_barchato',
            name: 'BAR EL CHATO', neon: 'BAR EL CHATO',
            tag: 'INSPECTOR VARGAS · HISTORIA', x: 1270, y: 695, w: 340, h: 260,
            wall: '#451a1a', roof: '#662626', neonColor: '#38bdf8', doorX: 1440, doorY: 980
          },
          {
            id: 'farmacia_2', type: 'pharmacy', roofKey: 'roof_pharmacy',
            name: 'FARMACIA PARALELO', neon: 'FARMACIA NOCTURNA',
            tag: 'ATRACAR (+750 PTA)', x: 1750, y: 695, w: 320, h: 260,
            wall: '#193836', roof: '#244f4c', neonColor: '#22c55e', doorX: 1910, doorY: 980, cooldown: 0
          },
          {
            id: 'encants', type: 'market', roofKey: 'roof_taller',
            name: 'ELS ENCANTS', neon: 'MERCADILLO ENCANTS',
            tag: 'MERCADO NEGRO · COMPRA/VENDE', x: 790, y: 1175, w: 340, h: 260,
            wall: '#473828', roof: '#634e38', neonColor: '#fbbf24', doorX: 960, doorY: 1460
          },
          {
            id: 'estacion', type: 'decor', roofKey: 'roof_comisaria',
            name: 'ESTACIÓN DE FRANCIA', neon: 'ESTACIÓN DE FRANCIA',
            tag: 'RENFE', x: 1270, y: 1175, w: 340, h: 260,
            wall: '#3d352e', roof: '#574b41', neonColor: '#fbbf24', doorX: null, doorY: null
          },

          // BELLVITGE SUR (South Rival Territory)
          {
            id: 'rival_club', type: 'decor', roofKey: 'roof_taller',
            name: 'LOCAL LOS CHUNGOS', neon: 'ESQUINA LOS CHUNGOS',
            tag: 'TERRITORIO RIVAL', x: 310, y: 1655, w: 320, h: 260,
            wall: '#4a1818', roof: '#6e2323', neonColor: '#f87171', doorX: null, doorY: null
          },
          {
            id: 'banco_sur', type: 'bank', roofKey: 'roof_bank',
            name: 'BANCO INDUSTRIAL', neon: 'CAJA INDUSTRIAL',
            tag: 'GOLPE (+4.000 PTA)', x: 790, y: 1655, w: 340, h: 260,
            wall: '#3b3022', roof: '#544532', neonColor: '#facc15', doorX: 960, doorY: 1940, cooldown: 0
          },
          {
            id: 'farmacia_sur', type: 'pharmacy', roofKey: 'roof_pharmacy',
            name: 'FARMACIA BELLVITGE', neon: 'FARMACIA SUR',
            tag: 'ATRACAR (+850 PTA)', x: 1270, y: 1655, w: 340, h: 260,
            wall: '#193836', roof: '#244f4c', neonColor: '#22c55e', doorX: 1440, doorY: 1940, cooldown: 0
          }
        ];

        // 3 Conquerable Turf Corners in Bellvitge Sur
        this.turfCorners = [
          { id: 'corner_1', name: 'ESQUINA LOS CHUNGOS', x: 470, y: 1950, conquered: false },
          { id: 'corner_2', name: 'PLAZA BELLVITGE', x: 1120, y: 1950, conquered: false },
          { id: 'corner_3', name: 'DESCAMPADO SUR', x: 1750, y: 1950, conquered: false }
        ];

        this.roadTileCols.forEach(tc => {
          this.roadTileRows.forEach(tr => {
            this.streetlights.push({ x: tc * TILE_SIZE - 26, y: tr * TILE_SIZE - 26 });
          });
        });

        this.props = [
          { type: 'kiosk', sprite: 'prop_kiosk', x: 1790, y: 350, r: 26, solid: true },
          { type: 'kiosk', sprite: 'prop_kiosk', x: 480, y: 1340, r: 26, solid: true },
          { type: 'kiosk', sprite: 'prop_kiosk', x: 1800, y: 1700, r: 26, solid: true },
          { type: 'dumpster', sprite: 'prop_dumpster_0', x: 350, y: 555, r: 16, vx: 0, vy: 0 },
          { type: 'dumpster', sprite: 'prop_dumpster_1', x: 1100, y: 555, r: 16, vx: 0, vy: 0 },
          { type: 'dumpster', sprite: 'prop_dumpster_2', x: 600, y: 995, r: 16, vx: 0, vy: 0 },
          { type: 'dumpster', sprite: 'prop_dumpster_1', x: 1560, y: 995, r: 16, vx: 0, vy: 0 },
          { type: 'dumpster', sprite: 'prop_dumpster_2', x: 830, y: 1955, r: 16, vx: 0, vy: 0 },
          { type: 'barrier', sprite: 'prop_barrier', x: 1715, y: 390, r: 14, vx: 0, vy: 0 },
          { type: 'cone', sprite: 'prop_cone', x: 1715, y: 355, r: 7, vx: 0, vy: 0 },
          { type: 'cone', sprite: 'prop_cone', x: 1715, y: 425, r: 7, vx: 0, vy: 0 },
          { type: 'barrier', sprite: 'prop_barrier', x: 1715, y: 1750, r: 14, vx: 0, vy: 0 },
          { type: 'cone', sprite: 'prop_cone', x: 1715, y: 1715, r: 7, vx: 0, vy: 0 }
        ];

        this.booths = [
          {
            id: 'booth_1', x: 645, y: 550, ringing: true,
            title: 'CABINA: EL TORNILLO DE LA MINA',
            desc: 'Lleva un coche hasta la Estación de Francia antes de 50 segundos.',
            reward: 950, targetX: 1440, targetY: 1490, targetLabel: 'Estación de Francia'
          },
          {
            id: 'booth_2', x: 1100, y: 985, ringing: true,
            title: 'CABINA: PAQUETE EN EL PARALELO',
            desc: 'Entrega el paquete en el Piso Franco del Besòs antes de 50 segundos.',
            reward: 1150, targetX: 470, targetY: 545, targetLabel: 'Piso Franco'
          },
          {
            id: 'booth_3', x: 640, y: 1475, ringing: true, type: 'hunt', timeLimit: 70, need: 3,
            title: 'CABINA: AJUSTE DE CUENTAS',
            desc: 'Los Chungos han tocado a uno de los nuestros. Abate a 3 rivales en Bellvitge antes de 70 segundos.',
            reward: 1400, targetX: 1296, targetY: 1900, targetLabel: 'Bellvitge Sur (3 rivales)'
          }
        ];

        const spawns = [
          { key: 'seat1430', x: 540, y: 616, angle: 0, aiDriver: false, hasRadio: false },
          { key: 'vespino', x: 375, y: 616, angle: 0, aiDriver: false, hasRadio: false },
          { key: 'r5copa', x: 890, y: 616, angle: Math.PI, aiDriver: false, hasRadio: true },
          { key: 'dyane6', x: 1172, y: 820, angle: Math.PI / 2, aiDriver: true, hasRadio: false },
          { key: 'r5copa', x: 692, y: 1250, angle: -Math.PI / 2, aiDriver: true, hasRadio: false },
          { key: 'dyane6', x: 1320, y: 1096, angle: Math.PI, aiDriver: false, hasRadio: true },
          { key: 'avia', x: 720, y: 1576, angle: 0, aiDriver: false, hasRadio: true },
          { key: 'seat1430', x: 1620, y: 1096, angle: 0, spriteOverride: 'seat1430_yellow', aiDriver: false, hasRadio: true },
          { key: 'dyane6', x: 1652, y: 1380, angle: Math.PI / 2, aiDriver: true, hasRadio: false },
          { key: 'panda', x: 1200, y: 1096, angle: Math.PI, aiDriver: true, hasRadio: false },
          { key: 'seat1430', x: 1560, y: 2056, angle: 0, spriteOverride: 'seat1430_blue', aiDriver: false, hasRadio: true },
          { key: 'r5copa', x: 2160, y: 900, angle: Math.PI / 2, aiDriver: true, hasRadio: false },
          { key: 'dyane6', x: 1500, y: 624, angle: 0, aiDriver: true, hasRadio: false },
          { key: 'r5copa', x: 240, y: 1300, angle: -Math.PI / 2, aiDriver: true, hasRadio: false },
          { key: 'taxi', x: 900, y: 1112, angle: 0, aiDriver: true, hasRadio: false },
          { key: 'familiar', x: 240, y: 1750, angle: Math.PI / 2, aiDriver: true, hasRadio: false },
          { key: 'santana', x: 1900, y: 632, angle: Math.PI, aiDriver: false, hasRadio: true },
          { key: 'derbi', x: 2160, y: 1500, angle: -Math.PI / 2, aiDriver: false, hasRadio: false },
          { key: 'bultaco', x: 720, y: 2000, angle: Math.PI / 2, aiDriver: false, hasRadio: false },
          { key: 'montesa', x: 1200, y: 420, angle: Math.PI / 2, aiDriver: false, hasRadio: false },
          { key: 'lechera', x: 1100, y: 2072, angle: 0, aiDriver: false, hasRadio: false },
          { key: 'ambulancia', x: 1680, y: 1750, angle: Math.PI / 2, aiDriver: true, hasRadio: false },
          { key: 'blindado', x: 2020, y: 1592, angle: 0, aiDriver: false, hasRadio: false },
          { key: 'seat600', x: 640, y: 616, angle: 0, aiDriver: false, hasRadio: true },
          { key: 'seat127', x: 1000, y: 1096, angle: 0, aiDriver: false, hasRadio: true },
          { key: 'r4l', x: 1400, y: 624, angle: 0, aiDriver: false, hasRadio: false },
          { key: 'c2cv', x: 860, y: 1576, angle: 0, aiDriver: false, hasRadio: true },
          { key: 'solara', x: 1760, y: 1096, angle: 0, aiDriver: false, hasRadio: true },
          { key: 'vespa', x: 470, y: 616, angle: 0, aiDriver: false, hasRadio: false },
          { key: 'mobylette', x: 1300, y: 2056, angle: 0, aiDriver: false, hasRadio: false },
          { key: 'basura', x: 1900, y: 1592, angle: 0, aiDriver: false, hasRadio: false },
          { key: 'limusina', x: 1500, y: 624, angle: 0, aiDriver: false, hasRadio: true }
        ];

        const placed = [];
        spawns.forEach((s, idx) => {
          const spec = VEHICLES[s.key];
          const pos = s.aiDriver ? { x: s.x, y: s.y, angle: s.angle } : this.curbSpot(s.x, s.y, placed);
          this.vehicles.push({
            id: 'veh_' + idx, specKey: s.key, sprite: s.spriteOverride || spec.sprite, parked: !s.aiDriver,
            x: pos.x, y: pos.y, vx: 0, vy: 0, angle: pos.angle,
            hp: spec.maxHp, maxHp: spec.maxHp,
            sirenOn: false, isPoliceAI: false, isCivilTraffic: !!s.aiDriver, repainted: false,
            hasRadio: !!s.hasRadio,
            turnCd: 0, honkCd: 0, panicTimer: 0
          });
        });

        // Spawn Rival Lieutenants at each Bellvitge corner
        this.turfCorners.forEach(tc => {
          this.peds.push({
            id: 'lt_' + tc.id,
            role: 'rival_lt',
            cornerId: tc.id,
            charRole: 'rival',
            x: tc.x, y: tc.y - 25,
            angle: Math.PI / 2,
            walkPhase: 0,
            hp: 150,
            maxHp: 150,
            moveTimer: 2,
            shootCd: 0,
            strafeDir: 1,
            aiState: 'patrol'
          });
        });

        // Policía de a pie (patrullan por las aceras)
        for (let i = 0; i < 5; i++) { const sp = this.randomSidewalk(); this.peds.push({ id: 'patrol_' + i, role: 'police', charRole: 'police', x: sp.x, y: sp.y, nav: sp.nav, angle: 0, walkPhase: Math.random() * 4, hp: 80, maxHp: 80, moveTimer: 1, shootCd: 0.6, strafeDir: 1, aiState: 'patrol', stateTimer: 0, targetBooth: null }); }
        for (let i = 0; i < 6; i++) { const sp = this.randomSidewalk(); this.peds.push({ id: 'abuela_' + i, abuela: true, bag: true, role: 'civil', charRole: 'civil', x: sp.x, y: sp.y, nav: sp.nav, angle: 0, walkPhase: Math.random() * 4, hp: 40, maxHp: 40, moveTimer: 1, shootCd: 0, strafeDir: 1, aiState: 'patrol', stateTimer: 0, targetBooth: null }); }
        // Ambient Pedestrians & Gang Members
        for (let i = 0; i < 44; i++) {
          const sp = this.randomSidewalk();
          const y = sp.y;
          let role = 'civil';
          if (y < 800) role = i % 2 === 0 ? 'friendly' : 'civil';
          else if (y > 1620) role = i % 2 === 0 ? 'rival' : 'civil';

          const x = sp.x;
          this.peds.push({
            nav: sp.nav,
            id: 'ped_' + i,
            role,
            charRole: role === 'friendly' ? 'quinqui' : (role === 'rival' ? 'rival' : 'civil'),
            x, y,
            angle: (Math.floor(Math.random() * 4) * Math.PI) / 2,
            walkPhase: Math.random() * 4,
            hp: role === 'rival' ? 85 : 55,
            maxHp: role === 'rival' ? 85 : 55,
            moveTimer: 1 + Math.random() * 2,
            shootCd: 0,
            strafeDir: Math.random() > 0.5 ? 1 : -1,
            aiState: 'patrol',
            stateTimer: 0,
            targetBooth: null
          });
        }
      },

      bindInputs() {
        window.addEventListener('keydown', (e) => {
          if (document.getElementById('titleScreen').style.display !== 'none') return;
          const gameKeys = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'KeyE', 'KeyQ', 'KeyR', 'KeyM', 'KeyH', 'Digit1', 'Digit2', 'Digit3', 'Digit4'];
          if (gameKeys.includes(e.code)) e.preventDefault();
          const isRepeat = e.repeat;
          this.keys[e.code] = true;
          if (isRepeat) return;

          if (e.code === 'Escape') {
            if (MG.active) return;
            if (document.getElementById('modalOverlay').style.display === 'flex') closeModal();
            else if (this.fullMapOpen) this.fullMapOpen = false;
            else openPauseModal();
            return;
          }
          if (document.getElementById('modalOverlay').style.display === 'flex') return;

          if (e.code === 'KeyE') this.interact(true);
          else if (e.code === 'KeyQ') this.cycleWeapon();
          else if (e.code === 'KeyB') this.useMedkit();
          else if (e.code === 'KeyJ') openDiaryModal();
          else if (e.code === 'KeyR' && this.player.inVehicle) AudioEngine.cycleRadio();
          else if (e.code === 'KeyM') this.toggleFullMap();
          else if (e.code === 'KeyH' && this.player.inVehicle) this.honk();
          else if (e.code === 'Digit1') this.selectWeapon(0);
          else if (e.code === 'Digit2') this.selectWeapon(1);
          else if (e.code === 'Digit3') this.selectWeapon(2);
          else if (e.code === 'Digit4') this.selectWeapon(3);
          else if (e.code === 'Space') {
            if (!this.player.inVehicle) this.attack();
            else if (VEHICLES[this.player.inVehicle.specKey].isPolice) {
              this.player.inVehicle.sirenOn = !this.player.inVehicle.sirenOn;
            }
          }
        }, { capture: true, passive: false });

        window.addEventListener('keyup', (e) => { this.keys[e.code] = false; }, { capture: true });

        this.canvas.addEventListener('pointerdown', (e) => {
          window.focus();
          this.canvas.focus();
          AudioEngine.init();
          if (e.pointerType === 'mouse') TouchInput.lastUsed = false;
          if (e.pointerType === 'mouse' && document.getElementById('modalOverlay').style.display !== 'flex') {
            const rect = this.canvas.getBoundingClientRect();
            this.mouse.x = e.clientX - rect.left;
            this.mouse.y = e.clientY - rect.top;
            this.mouse.active = true;
            this.attack();
          }
        });

        this.canvas.addEventListener('pointermove', (e) => {
          if (e.pointerType === 'mouse') {
            const rect = this.canvas.getBoundingClientRect();
            this.mouse.x = e.clientX - rect.left;
            this.mouse.y = e.clientY - rect.top;
            this.mouse.active = true;
          }
        });
      },

      getLevel() { return Math.min(15, Math.floor(Math.sqrt(this.player.respect / 60)) + 1); },

      addRespect(n) {
        const before = this.getLevel();
        this.player.respect += n;
        const after = this.getLevel();
        if (after > before) {
          const gained = after - before;
          this.player.statPoints += gained;
          this.player.hp = this.player.maxHp;
          AudioEngine.playCash();
          vibe([40, 40, 80]);
          this.addPopup(this.player.x, this.player.y - 36, `⭐ NIVEL ${after}`, '#fde047');
          showToast(`⭐ ¡NIVEL ${after}! +${gained} punto de atributo gratis en Billares El Recreo`);
        }
      },

      countHuntKill() {
        const m = this.player.activeMission;
        if (m && m.type === 'hunt') {
          m.kills++;
          this.addPopup(this.player.x, this.player.y - 28, `RIVAL ${Math.min(m.kills, m.need)}/${m.need}`, '#f87171');
        }
      },

      findAssistTarget(ox, oy, range) {
        let best = null, bd = range;
        this.peds.forEach(p => {
          if (p.role !== 'rival' && p.role !== 'rival_lt' && p.role !== 'police') return;
          if (p.cornerId && this.turfCorners.some(tc => tc.id === p.cornerId && tc.conquered)) return;
          const d = Math.hypot(p.x - ox, p.y - oy);
          if (d < bd) { bd = d; best = p; }
        });
        return best;
      },

      honk() {
        const v = this.player.inVehicle;
        if (!v) return;
        AudioEngine.playHorn();
        this.peds.forEach(p => {
          if (p.role === 'civil' && Math.hypot(p.x - v.x, p.y - v.y) < 150) {
            p.aiState = 'flee'; p.stateTimer = 2.5;
            p.angle = Math.atan2(p.y - v.y, p.x - v.x);
          }
        });
      },

      onCrash(speed) {
        if (this.drift && speed > 40) this.drift.clean = false;
        if (this.crashCd > 0 || speed < 110) return;
        this.crashCd = 0.3;
        const power = Math.min(1, speed / 320);
        this.camera.shake = Math.max(this.camera.shake, 4 + power * 9);
        AudioEngine.playCrash(power);
        const cv = this.player.inVehicle;
        if (cv) {
          const ca = cv.angle;
          this.spawnSparks(cv.x + Math.cos(ca) * 22, cv.y + Math.sin(ca) * 22, 8 + Math.round(power * 16), ca + Math.PI, 1.3);
          this.spawnFlashLight(cv.x + Math.cos(ca) * 22, cv.y + Math.sin(ca) * 22, 70, '255,210,120', 0.12);
          for (let i = 0; i < 3; i++) this.spawnSmoke(cv.x + Math.cos(ca) * 24, cv.y + Math.sin(ca) * 24, 'rgba(170,170,175,0.4)', 8);
        }
        vibe(Math.round(25 + power * 60));
        this.damageFlash = Math.max(this.damageFlash, power * 0.3);
      },

      setWeather(w, quiet) {
        this.weather = w;
        AudioEngine.setRain(w === 'RAIN');
        const btn = document.getElementById('btnWeather');
        if (btn) btn.textContent = w === 'RAIN' ? '🌧 ON' : '🌧 OFF';
        if (!quiet) showToast(w === 'RAIN' ? '🌧 Empieza a llover: menos agarre y más oscuridad' : '⛅ Escampa');
      },

      toggleWeather() { this.setWeather(this.weather === 'RAIN' ? 'CLEAR' : 'RAIN'); },

      updateEnvironment(dt) {
        let target = 0;
        if (this.timeOfDay === 'SUNSET') target = 0.5;
        else if (this.timeOfDay === 'NIGHT') target = 1;
        else if (this.timeOfDay === 'AUTO') {
          const ph = (this.clock % 360) / 360;
          if (ph < 0.30) target = 0;
          else if (ph < 0.45) target = (ph - 0.30) / 0.15;
          else if (ph < 0.75) target = 1;
          else if (ph < 0.90) target = 1 - (ph - 0.75) / 0.15;
          else target = 0;
          this.weatherTimer -= dt;
          if (this.weatherTimer <= 0) {
            this.weatherTimer = 90 + Math.random() * 120;
            if (Math.random() < 0.45) this.setWeather(this.weather === 'RAIN' ? 'CLEAR' : 'RAIN');
          }
        }
        this.darkness += (target - this.darkness) * Math.min(1, dt * (this.timeOfDay === 'AUTO' ? 20 : 2.5));
        this.rainAmt += ((this.weather === 'RAIN' ? 1 : 0) - this.rainAmt) * Math.min(1, dt * 0.8);
        if (this.damageFlash > 0) this.damageFlash = Math.max(0, this.damageFlash - dt * 1.4);
        if (this.crashCd > 0) this.crashCd -= dt;
      },

      saveGame(silent) {
        try {
          const p = this.player;
          const data = {
            v: 2, charIdx: p.charIdx, pelas: p.pelas, armor: p.armor, ammo: p.ammo,
            respect: p.respect, score: p.score || 0, statPoints: p.statPoints, weaponIdx: p.weaponIdx,
            inv: p.inv, loot: p.loot, stats: this.stats, streak: this.streak, extra: this.saveExtra ? this.saveExtra() : null,
            campaignStep: this.campaignStep, hasPharmacyStash: this.hasPharmacyStash, hasBankLootM4: this.hasBankLootM4,
            corners: this.turfCorners.filter(c => c.conquered).map(c => c.id),
            stats: PROTAGONISTS.map(c => ({ id: c.id, stats: c.stats, maxHp: c.maxHp })),
            timeOfDay: this.timeOfDay, weather: this.weather, clock: this.clock
          };
          localStorage.setItem(SAVE_KEY, JSON.stringify(data));
          if (!silent) showToast('💾 Partida guardada');
        } catch (e) { if (!silent) showToast('No se pudo guardar'); }
      },

      loadGame() {
        try {
          const raw = localStorage.getItem(SAVE_KEY);
          if (!raw) return false;
          const d = JSON.parse(raw);
          (d.stats || []).forEach(sp => {
            const c = PROTAGONISTS.find(x => x.id === sp.id);
            if (c && sp.stats) { c.stats = sp.stats; c.maxHp = sp.maxHp || c.maxHp; }
          });
          const idx = Math.max(0, Math.min(PROTAGONISTS.length - 1, d.charIdx | 0));
          const c = PROTAGONISTS[idx];
          const p = this.player;
          p.charIdx = idx;
          p.maxHp = c.maxHp + (c.stats.aguante - 5) * 10;
          p.hp = p.maxHp;
          p.armor = typeof d.armor === 'number' ? d.armor : c.armor;
          p.pelas = typeof d.pelas === 'number' ? d.pelas : p.pelas;
          if (d.ammo) p.ammo = d.ammo;
          p.respect = d.respect || 0; p.score = d.score || 0;
          p.statPoints = d.statPoints || 0;
          p.weaponIdx = d.weaponIdx || 0;
          if (d.inv) p.inv = Object.assign({ palanca: 0, taladro: 0, pasamontanas: 0, botiquin: 0, cadena: 0, navaja: 0, recortada: 0 }, d.inv);
          else { p.inv = { palanca: 1, taladro: 0, pasamontanas: 0, botiquin: 2, cadena: 1, navaja: 1, recortada: 1 }; }
          p.loot = d.loot || []; this.stats = d.stats || {}; this.streak = d.streak || 0;
          if (d.extra && this.loadExtra) this.loadExtra(d.extra);
          this.campaignStep = d.campaignStep || 0;
          this.hasPharmacyStash = !!d.hasPharmacyStash;
          this.hasBankLootM4 = !!d.hasBankLootM4;
          (d.corners || []).forEach(id => {
            const tc = this.turfCorners.find(t => t.id === id);
            if (tc) {
              tc.conquered = true;
              this.peds = this.peds.filter(ped => ped.cornerId !== id);
            }
          });
          if (d.timeOfDay) { this.timeOfDay = d.timeOfDay; this.syncTimeButton(); }
          this.clock = d.clock || 0;
          if (d.weather) this.setWeather(d.weather, true);
          this.updateHud();
          return true;
        } catch (e) { return false; }
      },

      renderOverlays(ctx, w, h) {
        // Lluvia
        if (this.rainAmt > 0.03) {
          ctx.save();
          ctx.strokeStyle = `rgba(190, 210, 240, ${0.38 * this.rainAmt})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          const n = Math.round(170 * this.rainAmt);
          for (let i = 0; i < n; i++) {
            const sx = (i * 131.7) % w;
            const sy = ((i * 57.3) + this.tick * (820 + (i % 5) * 70)) % (h + 40) - 20;
            ctx.moveTo(sx, sy); ctx.lineTo(sx - 5, sy + 17);
          }
          ctx.stroke();
          ctx.restore();
        }

        const px = this.player.inVehicle ? this.player.inVehicle.x : this.player.x;
        const py = this.player.inVehicle ? this.player.inVehicle.y : this.player.y;

        // Destello de sirenas en los bordes
        const copNear = this.vehicles.some(v => v.isPoliceAI && v.sirenOn && Math.hypot(v.x - px, v.y - py) < 650);
        if (copNear) {
          const red = Math.floor(this.tick * 5) % 2 === 0;
          const c1 = red ? '239, 68, 68' : '56, 189, 248';
          const c2 = red ? '56, 189, 248' : '239, 68, 68';
          let g = ctx.createLinearGradient(0, 0, 150, 0);
          g.addColorStop(0, `rgba(${c1}, 0.24)`); g.addColorStop(1, `rgba(${c1}, 0)`);
          ctx.fillStyle = g; ctx.fillRect(0, 0, 150, h);
          g = ctx.createLinearGradient(w, 0, w - 150, 0);
          g.addColorStop(0, `rgba(${c2}, 0.24)`); g.addColorStop(1, `rgba(${c2}, 0)`);
          ctx.fillStyle = g; ctx.fillRect(w - 150, 0, 150, h);
        }

        // Viñeta de daño y vida baja
        const lowHp = this.player.hp / this.player.maxHp < 0.3 ? (0.14 + 0.1 * Math.sin(this.tick * 6)) : 0;
        const dmg = Math.max(this.damageFlash, lowHp);
        if (dmg > 0.01) {
          const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.72);
          g.addColorStop(0, 'rgba(180, 0, 0, 0)');
          g.addColorStop(1, `rgba(180, 0, 0, ${Math.min(0.6, dmg * 1.4)})`);
          ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        }

        // Líneas de velocidad
        const v = this.player.inVehicle;
        if (v) {
          const sp = Math.hypot(v.vx, v.vy);
          if (sp > 230) {
            const a = Math.min(0.22, (sp - 230) / 420);
            ctx.save();
            ctx.strokeStyle = `rgba(255, 255, 255, ${a})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            const m = Math.min(w, h);
            for (let i = 0; i < 16; i++) {
              const ang = i * (Math.PI * 2 / 16) + Math.sin(this.tick * 3 + i) * 0.05;
              const r1 = m * (0.46 + (i % 3) * 0.04);
              ctx.moveTo(w / 2 + Math.cos(ang) * r1, h / 2 + Math.sin(ang) * r1);
              ctx.lineTo(w / 2 + Math.cos(ang) * (r1 + 40 + (i % 4) * 14), h / 2 + Math.sin(ang) * (r1 + 40 + (i % 4) * 14));
            }
            ctx.stroke();
            ctx.restore();
          }
        }
      },

      stat(k, n = 1) { this.stats[k] = (this.stats[k] || 0) + n; },
      owns(i) { const p = this.player; return i === 0 || (i === 1 && p.inv.navaja > 0) || (i === 2 && p.inv.recortada > 0) || (i === 3 && p.ammo.molotov > 0); },
      selectWeapon(idx) {
        if (!this.owns(idx)) { showToast(idx === 1 ? 'No tienes navaja. Cómprala en El Trastero' : idx === 2 ? 'No tienes recortada. Cómprala en El Trastero' : 'No tienes cócteles molotov'); return; }
        this.player.weaponIdx = idx; this.updateHud();
      },
      cycleWeapon() { for (let k = 1; k <= 4; k++) { const i = (this.player.weaponIdx + k) % 4; if (this.owns(i)) { this.player.weaponIdx = i; break; } } this.updateHud(); },
      hasItem(k) { return (this.player.inv[k] || 0) > 0; },
      useMedkit() {
        const p = this.player;
        if (p.inv.botiquin <= 0) return showToast('No tienes botiquines');
        if (p.hp >= p.maxHp) return;
        p.inv.botiquin--; p.hp = Math.min(p.maxHp, p.hp + 65); p.medCd = 6;
        this.addPopup(this.player.x, this.player.y - 26, '🩹 +65', '#4ade80'); AudioEngine.playCash(); this.updateHud();
      },
      toggleFullMap() { this.fullMapOpen = !this.fullMapOpen; },
      startHotwire(v, char) {
        if (MG.active) return;
        const spec = VEHICLES[v.specKey];
        MG.start('hotwire', { title: `🔌 PUENTEANDO ${spec.name.toUpperCase()}`, mana: char.stats.mana, car: spec.name, done: (r) => {
          v.hwCd = performance.now() + 1800;
          if (r.cancelled) return;
          if (r.win) { this.enterVehicleSuccess(v); this.stat('puentes'); this.addScore(60 + Math.round(spec.maxSpeed / 10) * 5, '🔌 PUENTE', '#fbbf24'); }
          else if (r.alarm) { AudioEngine.playOneShot(1200, 'square', 0.5, 0.05, 700); this.infraction('alarma', 150, 1, '¡Salta la alarma del coche!'); }
          else showToast('🔌 Se te ha escapado el motor, inténtalo otra vez');
        } });
      },
      addScore(n, label, color = '#fde047') {
        Cine.onScore(n, label); const P = this.player; P.score = (P.score || 0) + n; this.addRespect(Math.max(1, Math.round(n / 12)));
        this.addPopup(P.x, P.y - 34, `${label} +${n}`, color);
        const f = document.getElementById('styleFeed'), tot = document.getElementById('styleTot');
        if (tot) tot.textContent = 'ESTILO ' + P.score.toLocaleString('es-ES');
        if (f) { f.innerHTML = `<span style="color:${color}">${label}</span> <b>+${n}</b>`; f.style.opacity = 1; clearTimeout(this._sfT); this._sfT = setTimeout(() => { f.style.opacity = 0; }, 2400); }
      },
      driftLive(D) { const el = document.getElementById('styleLive'); if (el) el.textContent = D ? `💨 DERRAPE ${Math.floor(D.pts)}${D.clean ? '' : ' (sucio)'}` : ''; },
      updateDrift(dt, sp, lat, hb, v) {
        const D = this.drift || (this.drift = { t: 0, pts: 0, clean: true, grace: 0, chain: 0, chainT: 0 });
        if (D.chainT > 0) { D.chainT -= dt; if (D.chainT <= 0) D.chain = 0; }
        const sliding = sp > 100 && (Math.abs(lat) > 70 || (hb && Math.abs(lat) > 40));
        if (sliding) { D.t += dt; D.grace = 0.45; D.pts += dt * (26 + Math.abs(lat) * 0.55 + sp * 0.08); this.driftLive(D); }
        else if (D.t > 0) {
          D.grace -= dt;
          if (D.grace <= 0) {
            if (D.t >= 0.9 && D.clean && D.pts >= 30) { D.chain = Math.min(5, D.chain + 1); D.chainT = 4; const n = Math.round(D.pts * (1 + (D.chain - 1) * 0.35) / 5) * 5; this.stat('derrapes'); this.addScore(n, D.chain > 1 ? `DERRAPE CON CLASE ×${D.chain}` : 'DERRAPE CON CLASE', '#38bdf8'); }
            else if (D.t >= 0.9 && !D.clean) this.addPopup(v.x, v.y - 24, 'derrape sucio', '#a8a29e');
            D.t = 0; D.pts = 0; D.clean = true; this.driftLive(null);
          }
        }
      },
      onRunOver(p, pvv) {
        const now = performance.now() / 1000; this.runCombo = (now - (this.runLast || 0) < 3.5) ? (this.runCombo || 0) + 1 : 1; this.runLast = now;
        const base = p.role === 'police' ? 150 : (p.role === 'rival_lt' ? 200 : (p.role === 'rival' ? 100 : (p.abuela ? 90 : 60)));
        const sp = Math.hypot(pvv.vx, pvv.vy), mult = 1 + (this.runCombo - 1) * 0.5 + (sp > 230 ? 0.5 : 0);
        this.stat('atropellos'); this.addScore(Math.round(base * mult / 5) * 5, this.runCombo > 1 ? `ATROPELLO ×${this.runCombo}` : 'ATROPELLO', '#f87171'); Cine.onRunOver(this.runCombo, sp, p.role);
      },
      // Textos flotantes: se funden con el mismo texto cercano (xN), se separan en vertical y hay un tope para que no tapen la accion.
      addPopup(x, y, text, color = '#fde047') {
        const P = this.popups;
        for (let i = P.length - 1; i >= 0; i--) { const q = P[i]; if (q.base === text && q.life > 0.4 && Math.abs(q.x - x) < 90 && Math.abs(q.y - y) < 70) { q.n = (q.n || 1) + 1; q.text = text + ' ×' + q.n; q.life = 1.2; q.color = color; return; } }
        let yy = y; for (let k = 0; k < 4 && P.some(q => q.life > 0.2 && Math.abs(q.x - x) < 120 && Math.abs(q.y - yy) < 16); k++) yy -= 16;
        P.push({ x, y: yy, text, base: text, color, life: 1.2 }); if (P.length > 8) P.splice(0, P.length - 8);
      },

      triggerPoliceRadio(msg) {
        const el = document.getElementById('policeTicker');
        if (!el) return;
        el.textContent = `📻 ${msg}`;
        el.style.display = 'block';
        clearTimeout(this.radioBannerTimer);
        this.radioBannerTimer = setTimeout(() => { el.style.display = 'none'; }, 5000);
      },

      addCalenton(delta) {
        if (this.player.immunityTimer > 0 && delta > 0) return;
        const prev = Math.floor(this.player.calenton);
        this.player.calenton = Math.max(0, Math.min(5, this.player.calenton + delta));
        const curr = Math.floor(this.player.calenton);
        if (curr > prev) {
          vibe(60);
          this.spawnPoliceResponse(curr);
          const zone = this.getDistrictAt(this.player.x, this.player.y);
          const carName = this.player.inVehicle ? VEHICLES[this.player.inVehicle.specKey].name : 'sospechoso a pie';
          this.triggerPoliceRadio(`CENTRAL A Z-24: Nivel ${curr} · ${carName} avistado en ${zone.name}.`);
          if (curr >= 3 && this.roadblocks.length === 0) this.spawnRoadblock();
        }
        if (curr === 0) this.roadblocks = [];
        this.updateHud();
      },

      spawnPoliceResponse(level) {
        if (this.player.x < -50) return;
        const px = this.player.inVehicle ? this.player.inVehicle.x : this.player.x;
        const py = this.player.inVehicle ? this.player.inVehicle.y : this.player.y;
        const activeCops = this.vehicles.filter(v => v.isPoliceAI).length;
        const targetCount = level >= 5 ? 6 : Math.min(4, level);
        for (let i = activeCops; i < targetCount; i++) {
          const sp = this.roadSpawnPoint(px, py, 560, 820);
          if (!sp) continue;
          const key = level >= 4 && i % 3 === 2 ? 'moto_poli' : (level >= 2 ? (i % 2 ? 'seat131p' : 'zeta') : 'panda');
          this.vehicles.push({
            id: 'cop_' + Date.now() + '_' + i, specKey: key, sprite: VEHICLES[key].sprite,
            x: sp.x, y: sp.y, vx: 0, vy: 0, angle: sp.angle,
            hp: VEHICLES[key].maxHp, maxHp: VEHICLES[key].maxHp,
            sirenOn: true, isPoliceAI: true, isCivilTraffic: false, repainted: false, hasRadio: false,
            stuckTimer: 0, unstuckDir: 1, turnCd: 0, honkCd: 0, panicTimer: 0, curAiSpeed: 0
          });
        }
      },

      // Punto en una calzada (en su carril y sentido correcto), a cierta distancia del jugador
      roadSpawnPoint(px, py, dMin, dMax) {
        const K = TILE_SIZE;
        for (let t = 0; t < 50; t++) {
          const a = Math.random() * Math.PI * 2, d = dMin + Math.random() * (dMax - dMin);
          let x = px + Math.cos(a) * d, y = py + Math.sin(a) * d;
          x = Math.max(150, Math.min(WORLD_SIZE - 150, x)); y = Math.max(150, Math.min(WORLD_H - 150, y));
          const nc = this.roadTileCols.reduce((b, c) => Math.abs(c * K + 48 - x) < Math.abs(b * K + 48 - x) ? c : b);
          const nr = this.roadTileRows.reduce((b, r) => Math.abs(r * K + 48 - y) < Math.abs(b * K + 48 - y) ? r : b);
          let angle;
          if (Math.abs(nc * K + 48 - x) < Math.abs(nr * K + 48 - y)) {
            const down = this.oneWayCols[nc] !== undefined ? Math.cos(this.oneWayCols[nc] - Math.PI / 2) > 0 : (py > y);
            angle = down ? Math.PI / 2 : -Math.PI / 2; x = nc * K + 48 + (down ? -22 : 22);
          } else {
            const right = this.oneWayRows[nr] !== undefined ? Math.cos(this.oneWayRows[nr]) > 0 : (px > x);
            angle = right ? 0 : Math.PI; y = nr * K + 48 + (right ? 22 : -22);
          }
          if (this.collidesWorld(x, y, 24)) continue;
          if (Math.hypot(x - px, y - py) < dMin * 0.9) continue;
          if (this.vehicles.some(o => Math.hypot(o.x - x, o.y - y) < 60)) continue;
          return { x, y, angle };
        }
        return null;
      },

      // Aparca un coche con las ruedas medio subidas a la acera, en un tramo sin cruce
      curbSpot(x, y, placed) {
        const K = TILE_SIZE;
        const solve = (x0, y0) => {
          let best = null, bd = 1e9;
          this.roadTileCols.forEach(ci => [[ci * K, -1], [ci * K + K, 1]].forEach(([e, sd]) => { const d = Math.abs(x0 - e); if (d < bd) { bd = d; best = { V: true, e, sd }; } }));
          this.roadTileRows.forEach(ri => [[ri * K, -1], [ri * K + K, 1]].forEach(([e, sd]) => { const d = Math.abs(y0 - e); if (d < bd) { bd = d; best = { V: false, e, sd }; } }));
          return best;
        };
        for (let attempt = 0; attempt < 14; attempt++) {
          const b = solve(x, y);
          let px, py, ang, a = b.V ? y : x;
          const roads = b.V ? this.roadTileRows : this.roadTileCols;
          const ri = roads.find(r => a > r * K - 42 && a < r * K + K + 42);
          if (ri !== undefined) a = (a < ri * K + 48) ? ri * K - 44 - attempt * 4 : ri * K + K + 44 + attempt * 4;
          if (b.V) { px = b.e + b.sd * 4; py = a; ang = Math.random() < 0.5 ? Math.PI / 2 : -Math.PI / 2; }
          else { px = a; py = b.e + b.sd * 4; ang = Math.random() < 0.5 ? 0 : Math.PI; }
          if (px < 90 || py < 90 || px > WORLD_SIZE - 90 || py > WORLD_H - 90) { x += 40; y += 40; continue; }
          if (this.collidesWorld(px, py, 13) || placed.some(o => Math.hypot(o.x - px, o.y - py) < 50) || this.buildings.some(bd => bd.doorX !== null && Math.hypot(bd.doorX - px, bd.doorY - py) < 40)) {
            if (b.V) y += 58; else x += 58; continue;
          }
          const res = { x: px, y: py, angle: ang }; placed.push(res); return res;
        }
        const res = { x, y, angle: 0 }; placed.push(res); return res;
      },

      // Punto en una acera + dirección de paseo
      randomSidewalk(yMin = 260, yMax = 2180, avoidX, avoidY, avoidR = 0) {
        const K = TILE_SIZE;
        for (let t = 0; t < 60; t++) {
          let x, y, nav;
          if (Math.random() < 0.6) {
            const ci = this.roadTileCols[(Math.random() * 5) | 0], side = Math.random() < 0.5 ? -1 : 1;
            x = side < 0 ? ci * K - 11 : ci * K + K + 11; y = yMin + Math.random() * (yMax - yMin);
            nav = { axis: 'V', line: x, dir: Math.random() < 0.5 ? 1 : -1, wait: 0, blocked: 0 };
          } else {
            const ri = this.roadTileRows[(Math.random() * 5) | 0], side = Math.random() < 0.5 ? -1 : 1;
            y = side < 0 ? ri * K - 11 : ri * K + K + 11; x = 260 + Math.random() * 2070;
            if (y < yMin || y > yMax) continue;
            nav = { axis: 'H', line: y, dir: Math.random() < 0.5 ? 1 : -1, wait: 0, blocked: 0 };
          }
          const tx = Math.floor(x / K), ty = Math.floor(y / K);
          if (nav.axis === 'V' && this.roadTileRows.includes(ty)) continue;
          if (nav.axis === 'H' && this.roadTileCols.includes(tx)) continue;
          if (this.collidesWorld(x, y, 9)) continue;
          if (avoidR && Math.hypot(x - avoidX, y - avoidY) < avoidR) continue;
          return { x, y, nav };
        }
        return { x: 470, y: 600, nav: { axis: 'V', line: 470, dir: 1, wait: 0, blocked: 0 } };
      },

      navSnap(p, avoid) {   // avoid: eje que no se quiere (para cambiar de acera al quedarse bloqueado)
        const K = TILE_SIZE; let best = null, bd = 1e9;
        if (avoid !== 'V') this.roadTileCols.forEach(ci => [ci * K - 11, ci * K + K + 11].forEach(x => { const d = Math.abs(p.x - x); if (d < bd) { bd = d; best = { axis: 'V', line: x }; } }));
        if (avoid !== 'H') this.roadTileRows.forEach(ri => [ri * K - 11, ri * K + K + 11].forEach(y => { const d = Math.abs(p.y - y); if (d < bd) { bd = d; best = { axis: 'H', line: y }; } }));
        p.nav = { axis: best.axis, line: best.line, dir: Math.random() < 0.5 ? 1 : -1, wait: 0, blocked: 0 };
      },

      // Camina por la acera, cruza solo con el semáforo en rojo para los coches
      walkSidewalk(p, dt) {
        if (!p.nav) this.navSnap(p);
        const n = p.nav, K = TILE_SIZE, V = n.axis === 'V';
        const along = V ? 'y' : 'x', perp = V ? 'x' : 'y';
        const sp = p.abuela ? 21 : (p.role === 'police' ? 42 : 36);
        p.angle = V ? (n.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (n.dir > 0 ? 0 : Math.PI);
        const cur = Math.floor(p[along] / K), ahead = Math.floor((p[along] + n.dir * 24) / K);
        const roads = V ? this.roadTileRows : this.roadTileCols;
        const inRoad = roads.includes(cur);
        if (!inRoad && ahead !== cur && roads.includes(ahead)) {
          // a punto de cruzar
          const near = (arr, v) => arr.reduce((b, c) => Math.abs(c * K + 48 - v) < Math.abs(b * K + 48 - v) ? c : b);
          const c = V ? near(this.roadTileCols, p.x) : ahead, r = V ? ahead : near(this.roadTileRows, p.y);
          let ok = this.blackout > 0 ? !this.vehicles.some(o => !o.isPoliceAI && Math.abs(o.curAiSpeed || 0) > 20 && Math.hypot(o.x - (c * K + 48), o.y - (r * K + 48)) < 150) : this.lightState(c, r, V ? 'H' : 'V') === 'R';
          if (!ok) { n.wait += dt; if (n.wait < 14) return; }
          n.wait = 0;
        }
        if (inRoad) p.crossing = true;
        else if (p.crossing) {
          p.crossing = false;
          if (Math.random() < 0.35) { // gira en la esquina
            const lines = V ? this.roadTileRows : this.roadTileCols;
            let line = null, bd = 1e9;
            lines.forEach(ri => [ri * K - 11, ri * K + K + 11].forEach(l => { const d = Math.abs(p[along] - l); if (d < bd) { bd = d; line = l; } }));
            p.nav = { axis: V ? 'H' : 'V', line, dir: Math.random() < 0.5 ? 1 : -1, wait: 0, blocked: 0 };
            return;
          }
        }
        const step = sp * dt;
        const t = {}; t[along] = p[along] + n.dir * step; t[perp] = p[perp] + Math.max(-40 * dt, Math.min(40 * dt, n.line - p[perp]));
        const nx = V ? t.x : t.x, ny = t.y;
        const oob = nx < 60 || nx > WORLD_SIZE - 60 || ny < 60 || ny > WORLD_H - 60;
        if (oob || this.collidesWorld(nx, ny, 8) || this.vehicles.some(o => o.parked && Math.abs(o.x - nx) < 26 && Math.abs(o.y - ny) < 26)) {
          n.blocked += dt;
          if (n.blocked > 0.4) {
            n.blocked = 0; const now = this.tick;
            if (n.lastRev !== undefined && now - n.lastRev < 4) { const ax = n.axis; p.nav = null; this.navSnap(p, ax); return; }
            n.dir = -n.dir; n.lastRev = now;
          }
          return;
        }
        n.blocked = 0; p.x = nx; p.y = ny;
        p.walkPhase = (p.walkPhase || 0) + dt * 4.6;
      },

      copHit() {
        if (this.tick - (this._cpT || -9) < 2.5) return;
        this._cpT = this.tick; this.addCalenton(1);
      },

      // ---------- GORE ----------
      spawnGore(x, y, power, ang, kind, ped) {
        if (kind === 'fire') { this.corpses.push({ x, y, angle: Math.random() * 6.28, role: ped ? (ped.charRole || 'civil') : 'civil', life: 45, burnt: true }); return; }
        const P = power || 1, car = kind === 'car', shot = kind === 'shot';
        const n = Math.round((car ? 22 : shot ? 20 : 14) * P);
        for (let i = 0; i < n; i++) {
          const a = ang + (Math.random() - 0.5) * (car ? 1.3 : 2.4), sp = (car ? 140 : 90) + Math.random() * (car ? 260 : 190);
          this.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.3 + Math.random() * 0.5, color: Math.random() < 0.3 ? '#7f1d1d' : '#dc2626', size: 2 + Math.random() * 4, spark: true });
        }
        for (let i = 0; i < 4; i++) { // trozos
          const a = ang + (Math.random() - 0.5) * 2, sp = 60 + Math.random() * 150;
          this.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.9, color: i % 2 ? '#9f1239' : '#be123c', size: 5 + Math.random() * 3, spark: true });
        }
        this.gore.push({ x, y, r: 14 + 10 * P, t: 0, rot: Math.random() * 6.28, kind: 'pool', life: 60 });
        if (car) this.gore.push({ x: x + Math.cos(ang) * 34, y: y + Math.sin(ang) * 34, r: 58, t: 1, rot: ang, kind: 'drag', life: 50 });
        const splats = car ? 9 : 6;
        for (let i = 0; i < splats; i++) {
          const a = ang + (Math.random() - 0.5) * (car ? 1.0 : 2.8), d = 12 + Math.random() * (car ? 90 : 55);
          this.gore.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, r: 3 + Math.random() * 7, t: 1, rot: a, kind: 'splat', life: 55, stretch: 1 + Math.random() * 1.8 });
        }
        if (car) for (let i = 1; i <= 6; i++) this.gore.push({ x: x + Math.cos(ang) * i * 14, y: y + Math.sin(ang) * i * 14, r: 6 - i * 0.6, t: 1, rot: ang, kind: 'splat', life: 50, stretch: 2.4 });
        if (this.gore.length > 180) this.gore.splice(0, this.gore.length - 180);
        this.corpses.push({ x, y, angle: ang + (Math.random() - 0.5) * 1.2, role: ped ? (ped.charRole || 'civil') : 'civil', life: 40, flip: Math.random() < 0.5 });
        if (this.corpses.length > 40) this.corpses.shift();
        this.camera.shake = Math.max(this.camera.shake, car ? 6 : 3);
        this.hitstop = Math.max(this.hitstop || 0, car ? 0.05 : 0.025);
        AudioEngine.playOneShot(95, 'sine', 0.2, 0.16, 38);
        AudioEngine.playOneShot(520, 'sawtooth', 0.07, 0.03, 140);
      },

      updateGore(dt) {
        this.gore.forEach(g => { g.life -= dt; if (g.kind === 'pool' && g.t < 1) g.t = Math.min(1, g.t + dt * 0.5); });
        this.gore = this.gore.filter(g => g.life > 0);
        this.corpses.forEach(c => c.life -= dt);
        this.corpses = this.corpses.filter(c => c.life > 0);
        const pv = this.player.inVehicle;
        if (pv && pv.bloody > 0) {
          pv.bloody -= dt;
          const sp = Math.hypot(pv.vx, pv.vy);
          if (sp > 40 && Math.random() < dt * 14) this.gore.push({ x: pv.x - Math.cos(pv.angle) * 16, y: pv.y - Math.sin(pv.angle) * 16, r: 3.5, t: 1, rot: pv.angle, kind: 'splat', life: 20 + pv.bloody * 3, stretch: 2.2 });
        }
      },

      renderGore(ctx) {
        const cam = this.camera, hw = this.canvas.width / 2 / cam.zoom + 80, hh = this.canvas.height / 2 / cam.zoom + 80;
        this.gore.forEach(g => {
          if (Math.abs(g.x - cam.x) > hw || Math.abs(g.y - cam.y) > hh) return;
          const age = Math.max(0, Math.min(1, 1 - g.life / 55));
          const a = Math.min(1, g.life / 12) * 0.9;
          const rr = Math.round(185 - 95 * age), gg = Math.round(20 - 8 * age);
          ctx.save(); ctx.translate(g.x, g.y); ctx.rotate(g.rot);
          ctx.globalAlpha = Math.min(1, g.life / 12);
          if (g.kind === 'drag') { if (window.Atr) Atr.drawDrag(ctx, g); }
          else if (g.kind === 'pool') {
            const R = g.r * (0.5 + 0.5 * g.t);
            if (window.Atr && Atr.drawPool(ctx, g, R)) { ctx.restore(); return; }
            const gr = ctx.createRadialGradient(0, 0, 1, 0, 0, R);
            gr.addColorStop(0, `rgba(${rr},${gg},${gg},${a})`); gr.addColorStop(0.7, `rgba(${rr - 30},${gg},${gg},${a * 0.85})`); gr.addColorStop(1, 'rgba(60,5,5,0)');
            ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(0, 0, R, R * 0.8, 0, 0, Math.PI * 2); ctx.fill();
          } else {
            ctx.fillStyle = `rgba(${rr - 10},${gg},${gg},${a})`;
            ctx.beginPath(); ctx.ellipse(0, 0, g.r * (g.stretch || 1), g.r * 0.7, 0, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        });
        this.corpses.forEach(c => {
          if (Math.abs(c.x - cam.x) > hw || Math.abs(c.y - cam.y) > hh) return;
          const a = Math.min(1, c.life / 6);
          const cols = { civil: '#7c8aa5', quinqui: '#d97706', rival: '#7f1d1d', police: '#1e3a8a' };
          const body = c.burnt ? '#1c1917' : (cols[c.role] || '#7c8aa5');
          ctx.save(); ctx.globalAlpha = a; ctx.translate(c.x, c.y); ctx.rotate(c.angle);
          if (!c.burnt && window.Atr) { ctx.rotate(-c.angle); ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(0, 4, 24, 7, 0, 0, Math.PI * 2); ctx.fill(); if (Atr.drawBody(ctx, c)) { ctx.restore(); return; } ctx.rotate(c.angle); }
          ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(2, 3, 14, 7, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = c.burnt ? '#292524' : '#3f2d20'; ctx.lineWidth = 4; ctx.lineCap = 'round';
          const f = c.flip ? -1 : 1;
          ctx.beginPath(); ctx.moveTo(-6, 3 * f); ctx.lineTo(-17, 8 * f); ctx.moveTo(-6, -3 * f); ctx.lineTo(-18, -2 * f); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(5, 5 * f); ctx.lineTo(13, 11 * f); ctx.moveTo(5, -5 * f); ctx.lineTo(9, -12 * f); ctx.stroke();
          ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(0, 0, 10, 6.5, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = c.burnt ? '#292524' : '#e4b48a'; ctx.beginPath(); ctx.arc(11, 1 * f, 4.5, 0, Math.PI * 2); ctx.fill();
          if (!c.burnt) { ctx.fillStyle = 'rgba(150,15,15,0.8)'; ctx.beginPath(); ctx.ellipse(1, 1, 6, 4, 0.4, 0, Math.PI * 2); ctx.fill(); }
          ctx.restore();
        });
      },

      spawnRoadblock() {
        const px = this.player.inVehicle ? this.player.inVehicle.x : this.player.x;
        const py = this.player.inVehicle ? this.player.inVehicle.y : this.player.y;
        const K = TILE_SIZE, cands = [];
        this.roadTileCols.forEach(c => this.roadTileRows.forEach(r => { const x = c * K + 48, y = r * K + 48, d = Math.hypot(x - px, y - py); if (d > 380 && d < 900) cands.push({ x, y }); }));
        if (!cands.length) return;
        const pick = cands[(Math.random() * cands.length) | 0];
        this.roadblocks.push({ x: pick.x, y: pick.y, hp: 220, angle: Math.PI / 2 });
        showToast('🚧 ¡CONTROL POLICIAL CON FURGONETA EBRO!');
      },

      /**
       * COMPUTES PROXIMITY CONTEXT FOR SMART MOBILE BUTTON & KEY 'E'
       */
      nearGranny(r) {
        const px = this.player.inVehicle ? this.player.inVehicle.x : this.player.x, py = this.player.inVehicle ? this.player.inVehicle.y : this.player.y;
        let best = null, bd = r;
        this.peds.forEach(p => { if (!p.abuela || !p.bag) return; const d = Math.hypot(p.x - px, p.y - py); if (d < bd) { bd = d; best = p; } });
        return best;
      },
      isMoto(v) { return v && ['vespino', 'derbi', 'bultaco', 'montesa', 'vespa', 'mobylette'].includes(v.specKey); },

      snatchBag(g) {
        if (!g || !g.bag) return;
        const char = this.getChar(), moto = this.isMoto(this.player.inVehicle);
        const chance = Math.min(0.95, 0.58 + char.stats.mana * 0.03 + (moto ? 0.12 : 0));
        g.bag = false; g.bagT = 0;
        const px = this.player.x, py = this.player.y;
        if (Math.random() < chance) {
          const mult = char.id === 'merche' ? 1.25 : 1;
          const cash = Math.round((30 + Math.random() * 130) * mult);
          this.player.pelas += cash; this.stat('tirones');
          this.addPopup(g.x, g.y - 22, `👜 +${cash} PTA`, '#fbbf24');
          const table = [['Reloj Casio de pulsera', 70], ['Cadenita de oro', 160], ['Monedero de cuero', 45], ['Medallón de la Moreneta', 210], ['Mantilla de encaje', 90], ['Pitillera de plata', 140], ['Cartilla de ahorros (sin fondos)', 25], ['Pendientes de perlas', 240]];
          if (Math.random() < 0.4) { const it = table[(Math.random() * table.length) | 0]; this.player.loot.push({ n: it[0], v: it[1] }); showToast(`🎁 En el bolso: ${it[0]} (se vende en El Trastero)`); }
          g.aiState = 'flee'; g.stateTimer = 6; g.angle = Math.atan2(g.y - py, g.x - px);
          this.addPopup(g.x, g.y - 38, '¡AL LADRÓN!', '#f87171');
          AudioEngine.playOneShot(760, 'square', 0.18, 0.04, 380); AudioEngine.playCash();
          this.peds.forEach(o => { if (o.role === 'civil' && o !== g && Math.hypot(o.x - g.x, o.y - g.y) < 160) { o.aiState = 'flee'; o.stateTimer = 3; o.angle = Math.atan2(o.y - g.y, o.x - g.x); } });
          if (this.witness()) { this.addCalenton(1); this.notify('👮', 'Un agente ha visto el tirón', 'danger'); }
          this.hitstop = 0.05; this.camera.shake = Math.max(this.camera.shake, 3);
          this.jobEvent && this.jobEvent('tiron');
        } else {
          this.player.hp -= 7; this.damageFlash = 0.3; this.stat('bolsazos');
          this.addPopup(g.x, g.y - 22, '¡BOLSAZO!', '#f87171');
          AudioEngine.playMelee(); g.aiState = 'flee'; g.stateTimer = 4; g.angle = Math.atan2(g.y - py, g.x - px);
          g.bag = true; showToast('👵 ¡La abuela te ha arreado con el bolso!');
          this.peds.forEach(o => { if (o.role === 'civil' && Math.hypot(o.x - g.x, o.y - g.y) < 140 && Math.random() < 0.3) this.addCalenton(0.5); });
        }
        this.updateHud();
      },

      getProximityContext() {
        if (this.player.inVehicle) {
          const gm = this.isMoto(this.player.inVehicle) ? this.nearGranny(52) : null;
          if (gm) return { type: 'tiron', target: gm, icon: '👜', label: 'TIRÓN', border: '#fbbf24', bg: 'rgba(120,53,15,0.92)' };
          return { type: 'exit', icon: '🚪', label: 'SALIR', border: '#f87171', bg: 'rgba(127,29,29,0.88)' };
        }

        const gran = this.nearGranny(46);
        if (gran) return { type: 'tiron', target: gran, icon: '👜', label: 'TIRÓN', border: '#fbbf24', bg: 'rgba(120,53,15,0.92)' };
        const v5c = V5.context(); if (v5c) return v5c;

        // 1. Check Conquerable Turf Corner
        const corner = this.turfCorners.find(tc => !tc.conquered && Math.hypot(this.player.x - tc.x, this.player.y - tc.y) < 72);
        if (corner) {
          const ltAlive = this.peds.some(p => p.role === 'rival_lt' && p.cornerId === corner.id);
          if (!ltAlive) {
            return { type: 'tag', target: corner, icon: '🎨', label: 'PINTAR\nZONA', border: '#4ade80', bg: 'rgba(20,83,45,0.9)' };
          }
        }

        // 2. Check Payphone Booth
        const booth = this.player.activeMission ? null : this.booths.find(b => b.ringing && Math.hypot(this.player.x - b.x, this.player.y - b.y) < 62);
        if (booth) {
          return { type: 'booth', target: booth, icon: '☎️', label: 'CABINA', border: '#38bdf8', bg: 'rgba(14,116,144,0.9)' };
        }

        // 3a. Coche pegado a ti tiene prioridad sobre la puerta
        let closeVeh = null, closeD = 44;
        this.vehicles.forEach(v => {
          const d = Math.hypot(this.player.x - v.x, this.player.y - v.y);
          if (d < closeD) { closeD = d; closeVeh = v; }
        });
        // la puerta de un local tiene prioridad sobre un coche aparcado a su lado
        const doorB = this.buildings.find(b => b.doorX !== null && Math.hypot(this.player.x - b.doorX, this.player.y - b.doorY) < 52);
        if (closeVeh && doorB && closeD > 26) closeVeh = null;
        if (closeVeh) return this.vehCtx(closeVeh);

        // 3. Check Building Entrance
        const bld = this.buildings.find(b => b.doorX !== null && Math.hypot(this.player.x - b.doorX, this.player.y - b.doorY) < 62);
        if (bld) {
          const isHeist = bld.type === 'pharmacy' || bld.type === 'bank';
          return {
            type: 'building', target: bld,
            icon: isHeist ? '💰' : '🚪',
            label: isHeist ? 'ATRACAR' : 'ENTRAR',
            border: isHeist ? '#fbbf24' : '#4ade80',
            bg: isHeist ? 'rgba(120,53,15,0.9)' : 'rgba(20,83,45,0.9)'
          };
        }

        // 4. Check Nearby Vehicle (Hotwire or Radio Cassette Tirón)
        let nearestVeh = null, minD = 64;
        this.vehicles.forEach(v => {
          const d = Math.hypot(this.player.x - v.x, this.player.y - v.y);
          if (d < minD) { minD = d; nearestVeh = v; }
        });
        if (nearestVeh) return this.vehCtx(nearestVeh);

        return { type: 'none', icon: '🔑', label: 'ACCIÓN', border: '#78716c', bg: 'rgba(28,25,23,0.82)' };
      },

      vehCtx(v) {
        const locked = !v.owned && !v.isCivilTraffic && !v.isPoliceAI;
        if (locked && !this.hasItem('palanca')) return { type: 'vehicle', target: v, icon: '🔒', label: 'SIN\nPALANCA', border: '#f87171', bg: 'rgba(127,29,29,0.88)' };
        if (locked) return { type: 'vehicle', target: v, icon: '🔧', label: 'FORZAR\nPUERTA', border: '#fbbf24', bg: 'rgba(120,53,15,0.9)' };
        return { type: 'vehicle', target: v, icon: '🔌', label: v.isCivilTraffic ? 'ROBAR\nCOCHE' : 'ENTRAR', border: '#4ade80', bg: 'rgba(20,83,45,0.9)' };
      },

      interact(isInitialPress = false) {
        if (Interior.on) { if (isInitialPress) Interior.act(); return; }
        if (this.player.inVehicle && this.isMoto(this.player.inVehicle)) { const gm = this.nearGranny(52); if (gm) { if (isInitialPress) this.snatchBag(gm); return; } }
        if (this.player.inVehicle) {
          const v = this.player.inVehicle;
          v.sirenOn = false;
          this.player.x = v.x + Math.cos(v.angle - Math.PI / 2) * 32;
          this.player.y = v.y + Math.sin(v.angle - Math.PI / 2) * 32;
          this.player.inVehicle = null;
          TouchInput.syncContextMode(false);
          AudioEngine.stopRadio();
          AudioEngine.updateSiren(false);
          this.updateHud();
          return;
        }

        const ctxInfo = this.getProximityContext();
        if (ctxInfo.type === 'tiron') { if (isInitialPress) this.snatchBag(ctxInfo.target); return; }
        if (ctxInfo.type === 'v5') { if (isInitialPress) ctxInfo.run(); return; }
        if (ctxInfo.type === 'booth' && isInitialPress) {
          openBoothModal(ctxInfo.target);
        } else if (ctxInfo.type === 'tag') {
          this.player.minigame = {
            type: 'tag', target: ctxInfo.target, progress: 0.05
          };
        } else if (ctxInfo.type === 'building') {
          this.enterBuilding(ctxInfo.target, isInitialPress);
        } else if (ctxInfo.type === 'vehicle') {
          const v = ctxInfo.target;
          if (MG.active || (v.hwCd && performance.now() < v.hwCd)) return;
          const char = this.getChar();
          if (!v.owned && !v.isCivilTraffic && !v.isPoliceAI && !this.hasItem('palanca')) { if (isInitialPress) showToast('🔒 Necesitas una PALANCA para forzar la puerta. Cómprala en El Trastero'); return; }
          if (v.owned || v.isCivilTraffic) { this.enterVehicleSuccess(v); return; }
          // High Maña (El Chispas / La Gata) hotwires super fast!
          if (char.stats.mana >= 8) {
            this.enterVehicleSuccess(v);
          } else {
            this.startHotwire(v, char);
          }
        }
      },

      enterVehicleSuccess(v) {
        this.camKick = 0.12;
        const spec = VEHICLES[v.specKey];
        const forced = v.parked && !v.owned;
        v.owned = true; v.parked = false;
        if (forced && Math.random() < 0.2) { AudioEngine.playOneShot(1200, 'square', 0.5, 0.05, 700); this.infraction('alarma', 150, 1, '¡Salta la alarma del coche!'); }
        this.stat('coches');
        v.isPoliceAI = false;
        v.isCivilTraffic = false;
        this.player.inVehicle = v;
        this.player.minigame = null;
        TouchInput.syncContextMode(true);
        AudioEngine.startRadio();
        showToast(`🔑 Puente hecho: ${spec.name}`);
        if (spec.isPolice) this.addCalenton(2);
        else if (this.getChar().stats.sigilo < 6 && Math.random() < 0.25) this.addCalenton(1);
        this.updateHud();
      },

      stealCarRadioCassette(v) {
        if (!v || !v.hasRadio) return false;
        v.hasRadio = false;
        const mult = this.getChar().id === 'merche' ? 1.25 : 1.0;
        const cash = Math.round(220 * mult);
        this.player.pelas += cash;
        AudioEngine.playGlassSmash();
        setTimeout(() => AudioEngine.playCash(), 90);
        this.addPopup(v.x, v.y - 20, `📻 TIRÓN +${cash} PTA`, '#fbbf24');
        showToast(`📻 ¡Cristal roto! Radiocasete vendido por +${cash} PTA`);
        if (this.getChar().stats.sigilo < 7 && Math.random() < 0.4) this.addCalenton(1);
        this.updateHud();
        return true;
      },

      enterBuilding(b, isInitialPress) {
        if (!V7.passthru && V7.enter(b, isInitialPress)) return;
        if (b.type === 'safehouse' && isInitialPress) {
          // Check Campaign Mission 3 or Mission 4 completion upon reaching Piso Franco!
          if ((this.campaignStep === 2 || (this.campaignStep === 3 && this.hasBankLootM4)) && this.player.calenton >= 2) {
            showToast('🚓 Te siguen de cerca. Despista a la pasma (calentón por debajo de 2) o descansa dentro para enfriarte');
          }
          if (this.campaignStep === 2 && this.player.calenton < 2) {
            this.campaignStep = 3;
            this.player.pelas += 1200;
            AudioEngine.playCash();
            openCampaignModal(this.campaignMissions[3]);
            return;
          }
          if (this.campaignStep === 3 && this.hasBankLootM4 && this.player.calenton < 2) {
            this.hasBankLootM4 = false;
            this.campaignStep = 4;
            this.player.pelas += 5000;
            this.addRespect(150);
            AudioEngine.playCash();
            openModal(
              '🏆 ¡LEYENDA DE BARNA \'84!',
              '<p>Has sobrevivido a la traición del Inspector Vargas, has reventado la Caja de Ahorros y te has convertido en el rey del extrarradio.</p><p><strong>Recompensa final: +5.000 PTA</strong>. Puedes seguir conquistando Bellvitge o subiendo tus estadísticas RPG en Billares El Recreo.</p>',
              '<button class="btn-84 btn-green" onclick="closeModal()">▶ SEGUIR REINANDO EN EL BARRIO</button>'
            );
            return;
          }
          openSafehouseModal();
        } else if (b.type === 'billar' && isInitialPress) {
          openBillarModal();
        } else if (b.type === 'chiringuito' && isInitialPress) {
          if (this.player.pelas < 60) return showToast('Faltan 60 PTA para un bocata y una cerveza');
          this.player.pelas -= 60; this.player.hp = Math.min(this.player.maxHp, this.player.hp + 40);
          AudioEngine.playCash(); this.updateHud();
          showToast('🥖🍺 Bocata de calamares y una Estrella fresquita: +40 salud');
        } else if (b.type === 'park' && isInitialPress) {
          if ((b.cooldown || 0) > 0) return showToast(`La noria está parada. Espera ${Math.ceil(b.cooldown)}s`);
          if (this.player.pelas < 100) return showToast('La noria cuesta 100 PTA');
          this.player.pelas -= 100; b.cooldown = 40; this.addCalenton(-2); this.addRespect(10); this.updateHud();
          showToast('🎡 Desde lo alto de la noria ves toda Barcelona… y la pasma pierde tu rastro · +10 respeto');
        } else if (b.type === 'church' && isInitialPress) {
          if ((b.cooldown || 0) > 0) return showToast('🕯 Ya has encendido una vela. Vuelve más tarde');
          b.cooldown = 60; this.addCalenton(-1);
          showToast('🕯 Enciendes una vela en el Sagrat Cor: la suerte te acompaña (−1 calentón)');
        } else if (b.type === 'mirador' && isInitialPress) {
          if (!b.seen) { b.seen = true; this.addRespect(15); showToast('🌆 Mirador de les Aigües: Barcelona entera a tus pies · +15 respeto'); }
          else showToast('🌆 Qué vistas, tío. La ciudad parece de juguete');
        } else if (b.type === 'tienda' && isInitialPress) {
          openShopModal();
        } else if (b.type === 'market' && isInitialPress) {
          openMarketModal();
        } else if (b.type === 'corrupt_bar' && isInitialPress) {
          openCorruptBarModal();
        } else if (b.type === 'pharmacy') {
          if (b.cooldown > 0) return showToast(`Farmacia vacía. Espera ${Math.ceil(b.cooldown)}s`);
          if (!isInitialPress) return;
          if (this.player.calenton < 1) this.addCalenton(1 - (this.player.inv.pasamontanas ? 1 : 0) + (this.player.inv.pasamontanas ? 1 : 0));
          startHeist(b);
        } else if (b.type === 'bank') {
          if (b.cooldown > 0) return showToast(`Caja fuerte vacía. Espera ${Math.ceil(b.cooldown)}s`);
          if (!isInitialPress) return;
          if (this.player.calenton < 2) this.addCalenton(2);
          showToast('🚨 ¡Alarma silenciosa! Abre la caja antes de que llegue la pasma');
          startHeist(b);
        }
      },

      completeRobbery(b) {
        const char = this.getChar();
        const mult = char.id === 'merche' ? 1.25 : 1.0;
        this.player.minigame = null;
        AudioEngine.playCash();

        if (b.type === 'pharmacy') {
          const cash = Math.round((b.id === 'farmacia_sur' ? 850 : 700) * mult);
          this.player.pelas += cash;
          this.player.hp = this.player.maxHp;
          b.cooldown = 35;
          this.addRespect(30);
          this.addCalenton(2);
          this.addPopup(this.player.x, this.player.y - 20, `+${cash} PTA`, '#4ade80');
          if (this.campaignStep === 1) {
            this.hasPharmacyStash = true;
            showToast('💊 ¡Alijo conseguido! Llévaselo al Inspector Vargas (Bar El Chato)');
          } else {
            showToast(`💊 ¡Farmacia atracada! +${cash} PTA y Salud al 100%`);
          }
        } else if (b.type === 'bank') {
          const cash = Math.round((b.id === 'banco_sur' ? 4000 : 3200) * mult);
          this.player.pelas += cash;
          b.cooldown = 65;
          this.addRespect(80);
          this.addCalenton(4);
          this.camera.shake = 10;
          this.addPopup(this.player.x, this.player.y - 20, `+${cash} PTA`, '#facc15');
          if (this.campaignStep === 3) {
            this.hasBankLootM4 = true;
            showToast('💰 ¡CAJA REVENTADA! Escapa al Piso Franco de La Mina');
          } else {
            showToast(`💰 ¡CAJA FUERTE REVENTADA! +${cash} PTA`);
          }
        }
      },

      attack() {
        if (Interior.on) return;
        if (this.player.attackCd > 0) return;
        const char = this.getChar();
        const ox = this.player.inVehicle ? this.player.inVehicle.x : this.player.x;
        const oy = this.player.inVehicle ? this.player.inVehicle.y : this.player.y;
        let aimAngle = this.player.inVehicle ? this.player.inVehicle.angle : this.player.angle;
        if (!this.player.inVehicle && TouchInput.lastUsed) {
          const tgt = this.findAssistTarget(ox, oy, 430);
          if (tgt) { aimAngle = Math.atan2(tgt.y - oy, tgt.x - ox); this.player.angle = aimAngle; }
        }
        if (!this.owns(this.player.weaponIdx)) this.player.weaponIdx = 0;
        const wIdx = this.player.weaponIdx;
        const meleeScale = 0.7 + char.stats.aguante * 0.08;

        if (wIdx === 0 || wIdx === 1) {
          if (this.player.inVehicle) return;
          this.player.attackCd = wIdx === 1 ? 0.28 : 0.38;
          AudioEngine.playMelee();

          // Check if smashing a parked car with a radio cassette ("Tirón")!
          const enemyClose = this.peds.some(p => p.role !== 'friendly' && p.role !== 'bodyguard' && Math.hypot(p.x - ox, p.y - oy) < 58);
          const radioCar = enemyClose ? null : this.vehicles.find(v => v.hasRadio && Math.hypot(v.x - ox, v.y - oy) < 58);
          if (radioCar) {
            this.stealCarRadioCassette(radioCar);
            return;
          }

          const fist = wIdx === 0 && !this.player.inv.cadena;
          const reach = fist ? 40 : (wIdx === 0 ? 58 : 46);
          const dmg = (fist ? 15 : (wIdx === 0 ? 36 : 48)) * meleeScale;

          this.particles.push({
            x: ox + Math.cos(aimAngle) * 24, y: oy + Math.sin(aimAngle) * 24,
            vx: 0, vy: 0, life: 0.14, color: '#fef08a', size: 12
          });

          this.peds.forEach(p => {
            if (p.role === 'friendly' || p.role === 'bodyguard') return;
            if (Math.hypot(p.x - ox, p.y - oy) < reach) {
              p.hp -= dmg; p.hitAng = aimAngle; p.killedBy = 'melee';
              if (p.role === 'police') this.copHit();
              this.spawnBlood(p.x, p.y);
              this.addPopup(p.x, p.y - 16, `-${Math.round(dmg)}`, '#f87171');
              this.hitstop = 0.025;
              if (p.role === 'civil' && p.aiState === 'snitch') {
                p.aiState = 'flee';
                p.stateTimer = 4;
                showToast('🤫 ¡Chivato callado antes de llamar!');
              }
            }
          });
          this.alertNearbyNpcs(ox, oy, 220, false);
        } else if (wIdx === 2) {
          if (this.player.ammo.shotgun <= 0) return showToast('Sin cartuchos de Recortada');
          this.player.ammo.shotgun--;
          this.player.attackCd = 0.48;
          this.camera.shake = 7;
          AudioEngine.playShotgun();
          this.spawnFlashLight(ox + Math.cos(aimAngle) * 28, oy + Math.sin(aimAngle) * 28, 170, '255,200,90', 0.1);
          this.spawnSparks(ox + Math.cos(aimAngle) * 26, oy + Math.sin(aimAngle) * 26, 10, aimAngle, 0.35);
          this.alertNearbyNpcs(ox, oy, 480, true);

          this.particles.push({
            x: ox + Math.cos(aimAngle) * 24, y: oy + Math.sin(aimAngle) * 24,
            vx: 0, vy: 0, life: 0.08, color: '#fde047', size: 14, isFlash: true
          });

          for (let i = -2; i <= 2; i++) {
            const spread = aimAngle + i * 0.085;
            this.bullets.push({
              x: ox + Math.cos(aimAngle) * 20, y: oy + Math.sin(aimAngle) * 20,
              vx: Math.cos(spread) * 680, vy: Math.sin(spread) * 680,
              life: 0.45, fromPlayer: true, damage: 24 * meleeScale
            });
          }
          if (this.player.calenton < 1) this.addCalenton(1);
        } else if (wIdx === 3) {
          if (this.player.ammo.molotov <= 0) return showToast('Sin Cócteles Molotov');
          this.player.ammo.molotov--;
          this.player.attackCd = 0.65;
          AudioEngine.playMelee();
          this.alertNearbyNpcs(ox, oy, 420, true);
          this.molotovs.push({
            x: ox, y: oy, vx: Math.cos(aimAngle) * 320, vy: Math.sin(aimAngle) * 320, life: 0.65
          });
        }
        this.updateHud();
      },

      alertNearbyNpcs(ox, oy, radius, isGunshot) {
        const zone = this.getDistrictAt(ox, oy);
        const char = this.getChar();
        const snitchChance = Math.max(0.15, 0.65 - char.stats.sigilo * 0.05);

        this.peds.forEach(p => {
          const dist = Math.hypot(p.x - ox, p.y - oy);
          if (dist > radius) return;
          if (p.role === 'civil') {
            if (zone.id === 'neutral' && isGunshot && p.aiState !== 'snitch' && Math.random() < snitchChance) {
              let bestBooth = null, bestD = 750;
              this.booths.forEach(b => {
                const bd = Math.hypot(b.x - p.x, b.y - p.y);
                if (bd < bestD) { bestD = bd; bestBooth = b; }
              });
              if (bestBooth) {
                p.aiState = 'snitch';
                p.targetBooth = bestBooth;
                p.stateTimer = 9;
                return;
              }
            }
            p.aiState = 'flee';
            p.stateTimer = 4.5;
            p.angle = Math.atan2(p.y - oy, p.x - ox);
          }
        });

        if (isGunshot) {
          this.vehicles.forEach(v => {
            if (v.isCivilTraffic && Math.hypot(v.x - ox, v.y - oy) < radius) v.panicTimer = 3.5;
          });
        }
      },

      // ===================== SIMULADOR BARCELONA 80s =====================
      oneWayCols: { 7: Math.PI / 2, 17: -Math.PI / 2 },
      oneWayRows: { 6: 0, 16: Math.PI },
      colNames: { 2: 'Av. Diagonal', 7: 'C/ Marina', 12: 'Pg. de Sant Joan', 17: 'C/ Sant Antoni', 22: 'Av. Meridiana' },
      rowNames: { 2: 'Ronda Litoral', 6: 'C/ Pallars', 11: 'Gran Via', 16: 'C/ Aragó', 21: 'Ronda de Dalt', 26: 'C/ Nou de la Rambla', 31: 'Av. de les Drassanes', 36: 'Moll de la Fusta' },
      stations: [{ x: 1920, y: 430 }, { x: 1920, y: 1820 }],
      blackout: 0, evtTimer: 75, evBarca: 0,

      buildLights() {
        this.lights = [];
        this.roadTileCols.forEach(c => this.roadTileRows.forEach(r => this.lights.push({ c, r, x: c * TILE_SIZE + TILE_SIZE / 2, y: r * TILE_SIZE + TILE_SIZE / 2 })));
      },

      lightState(c, r, axis) {
        if (this.blackout > 0) return Math.floor(this.tick * 1.5) % 2 ? 'Y' : 'O';
        const t = (this.tick + ((c * 3 + r * 5) % 7) * 2.1) % 15;
        const v = t < 6 ? 'G' : (t < 7.5 ? 'Y' : 'R');
        const h = t < 7.5 ? 'R' : (t < 13.5 ? 'G' : 'Y');
        return axis === 'V' ? v : h;
      },

      lightBlocks(v) {
        if (!this.lights) this.buildLights();
        const fx = Math.cos(v.angle), fy = Math.sin(v.angle), axis = Math.abs(fx) > Math.abs(fy) ? 'H' : 'V';
        for (const L of this.lights) {
          const dx = L.x - v.x, dy = L.y - v.y, along = dx * fx + dy * fy;
          if (along < 92 || along > 150) continue;
          if (Math.abs(-dx * fy + dy * fx) > 40) continue;
          const st = this.lightState(L.c, L.r, axis);
          if (st === 'R' || (st === 'Y' && this.blackout <= 0 && along > 118)) return true;
        }
        return false;
      },

      laneAssist(v, dt) {
        const fx = Math.cos(v.angle), fy = Math.sin(v.angle), K = TILE_SIZE;
        const ci = Math.floor(v.x / K), ri = Math.floor(v.y / K), onC = this.roadTileCols.includes(ci), onR = this.roadTileRows.includes(ri);
        if (onC !== onR) {
          // sentido obligatorio en calles de dirección única
          const req = onC ? this.oneWayCols[ci] : this.oneWayRows[ri];
          const vertical = Math.abs(fy) > Math.abs(fx);
          if (req !== undefined && ((onC && vertical) || (onR && !vertical)) && Math.cos(v.angle - req) < 0) v.angle += Math.PI;
        }
        v.angle = Math.atan2(Math.sin(v.angle), Math.cos(v.angle));
        if (Math.abs(fx) > 0.9 && onR) { const ly = ri * K + K / 2 + (fx > 0 ? 22 : -22); v.y += (ly - v.y) * Math.min(1, dt * 3); }
        else if (Math.abs(fy) > 0.9 && onC) { const lx = ci * K + K / 2 + (fy > 0 ? -22 : 22); v.x += (lx - v.x) * Math.min(1, dt * 3); }
      },

      onRoadXY(x, y) {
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
      civilTurn(v) {
        const K = TILE_SIZE, ci = Math.floor(v.x / K), ri = Math.floor(v.y / K);
        if (!this.roadTileCols.includes(ci) || !this.roadTileRows.includes(ri)) return;
        const cx = ci * K + K / 2, cy = ri * K + K / 2, horiz = Math.abs(Math.cos(v.angle)) > 0.7;
        const along = horiz ? v.x - cx : v.y - cy;
        if (Math.abs(along) > 6) return;
        const key = ci + ',' + ri;
        if (v.lastTile === key || v.turnCd > 0) return;
        v.lastTile = key;
        if (Math.random() > 0.4) return;
        let na = v.angle + (Math.random() > 0.5 ? 1 : -1) * (Math.PI / 2);
        const ok = (ang) => {
          const goH = Math.abs(Math.cos(ang)) > 0.7;
          const req = goH ? this.oneWayRows[ri] : this.oneWayCols[ci];
          return req === undefined || Math.cos(ang - req) > 0;
        };
        if (!ok(na)) { na = v.angle + (na - v.angle) * -1; if (!ok(na)) return; }
        v.angle = na; v.turnCd = 1.2;
      },

      notify(icon, text, kind = 'info') {
        const box = document.getElementById('avisoStack'); if (!box) return;
        const el = document.createElement('div');
        el.className = 'aviso ' + kind; el.textContent = icon + ' ' + text;
        box.appendChild(el);
        while (box.children.length > 4) box.removeChild(box.firstChild);
        setTimeout(() => el.classList.add('out'), 4800);
        setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 5400);
      },

      witness() {
        const px = this.player.x, py = this.player.y;
        const pv = this.player.inVehicle;
        if (this.vehicles.some(v => v !== pv && VEHICLES[v.specKey].isPolice && Math.hypot(v.x - px, v.y - py) < 280)) return true;
        return this.peds.some(p => p.role === 'police' && Math.hypot(p.x - px, p.y - py) < 220);
      },

      infraction(kind, fine, heat, txt) {
        this.infrCd = this.infrCd || {};
        if ((this.infrCd[kind] || 0) > this.tick) return;
        this.infrCd[kind] = this.tick + 7;
        if (this.witness()) {
          this.player.pelas = Math.max(0, this.player.pelas - fine);
          this.notify('🚨', `${txt} · MULTA −${fine} PTA`, 'danger');
          AudioEngine.playOneShot(1800, 'sine', 0.22, 0.03);
          if (heat) this.addCalenton(heat);
          this.updateHud();
        } else {
          this.notify('🙈', `${txt} · nadie te ha visto`, 'info');
        }
      },

      updateTraffic(dt, px, py) {
        const K = TILE_SIZE, pv = this.player.inVehicle;
        if (this.blackout > 0) { this.blackout -= dt; if (this.blackout <= 0) this.notify('💡', 'Vuelve la luz en el barrio', 'info'); }
        if (this.evBarca > 0) {
          const prev = this.evBarca; this.evBarca -= dt;
          if (Math.floor(prev / 15) !== Math.floor(this.evBarca / 15) && this.player.calenton > 0) this.addCalenton(-1);
          if (prev > this.evGoalAt && this.evBarca <= this.evGoalAt) {
            this.notify('⚽', '¡¡GOOOL del Barça!! Bocinazos por todo el barrio', 'info');
            [0, 160, 330, 520].forEach(t => setTimeout(() => AudioEngine.playOneShot(380 + Math.random() * 80, 'square', 0.3, 0.02, 900), t));
            this.camera.shake = Math.max(this.camera.shake, 3);
          }
          if (this.evBarca <= 0) this.notify('📻', 'Final del partido: la gente vuelve a la calle y la pasma al servicio', 'info');
        }
        this.vehicles = this.vehicles.filter(v => !(v.expireAt && this.tick > v.expireAt && v !== pv));
        this.vehicles = this.vehicles.filter(v => !(v.despawnFar && v !== pv && this.player.calenton < 1 && Math.hypot(v.x - px, v.y - py) > 720));
        this.popT -= dt;
        if (this.popT <= 0 && px > 0 && px < WORLD_SIZE) {
          this.popT = 2.5;
          const cnt = (f) => this.peds.filter(f).length;
          const want = [
            ['abuela', 6, p => p.abuela],
            ['civil', 24, p => p.role === 'civil' && !p.free && p.nav && !p.abuela],
            ['friendly', 7, p => p.role === 'friendly' && !p.free],
            ['rival', 9, p => p.role === 'rival' && !p.cornerId],
            ['police', 4, p => p.role === 'police' && !p.free]
          ];
          for (let [role, n, f] of want) {
            if (cnt(f) >= n) continue;
            const yr = role === 'friendly' ? [260, 800] : (role === 'rival' ? [1620, 2480] : [260, WORLD_H - 220]);
            const sp = this.randomSidewalk(yr[0], yr[1], px, py, 620);
            if (Math.hypot(sp.x - px, sp.y - py) < 620) continue;
            const isAb = role === 'abuela'; if (isAb) role = 'civil';
            this.peds.push({ abuela: isAb, bag: isAb, id: 'ped_r' + Math.random().toString(36).slice(2), role, charRole: role === 'friendly' ? 'quinqui' : (role === 'rival' ? 'rival' : (role === 'police' ? 'police' : 'civil')), x: sp.x, y: sp.y, nav: sp.nav, angle: 0, walkPhase: Math.random() * 4, hp: role === 'rival' ? 85 : (role === 'police' ? 80 : 55), maxHp: role === 'rival' ? 85 : (role === 'police' ? 80 : 55), moveTimer: 1, shootCd: 0, strafeDir: 1, aiState: 'patrol', stateTimer: 0, targetBooth: null });
            break;
          }
          const civ = this.vehicles.filter(v => v.isCivilTraffic && !v.isPatrol).length;
          if (civ < 9) {
            const sp = this.roadSpawnPoint(px, py, 640, 1000);
            if (sp) {
              const key = ['r5copa', 'dyane6', 'seat1430', 'taxi', 'familiar', 'avia', 'seat600', 'seat127', 'r4l', 'c2cv', 'solara', 'seat600', 'seat127', 'r4l'][(Math.random() * 14) | 0], spec = VEHICLES[key];
              this.vehicles.push({ id: 'civ_' + Math.random().toString(36).slice(2), specKey: key, sprite: spec.sprite, x: sp.x, y: sp.y, vx: 0, vy: 0, angle: sp.angle, hp: spec.maxHp, maxHp: spec.maxHp, sirenOn: false, isPoliceAI: false, isCivilTraffic: true, repainted: false, hasRadio: Math.random() < 0.25, turnCd: 0, honkCd: 0, panicTimer: 0 });
            }
          }
        }
        this.evtTimer -= dt;
        if (this.evtTimer <= 0 && this.blackout <= 0 && this.evBarca <= 0) {
          this.evtTimer = 90 + Math.random() * 90;
          const r = Math.random();
          if (r < 0.34) {
            this.evBarca = 75; this.evGoalAt = 20 + Math.random() * 35;
            this.notify('📻', 'CENTRAL: Barça–Madrid en el Camp Nou. Bares llenos y la policía, pendiente del partido: menos calentón', 'info');
            if (this.player.calenton > 0) this.addCalenton(-1);
          } else if (r < 0.67) {
            this.blackout = 45; this.notify('⚡', 'APAGÓN en el barrio: semáforos intermitentes y farolas apagadas', 'warn');
          } else {
            this.notify('🚓', 'REDADA: patrullas de la Policía Nacional vigilan las calles. ¡Ojo con las infracciones!', 'danger');
            for (let i = 0; i < 2; i++) {
              const ci = this.roadTileCols[(Math.random() * 5) | 0], ri = this.roadTileRows[(Math.random() * 5) | 0];
              const vx = ci * K + K / 2 + (i ? 40 : -40), vy = ri * K + K / 2 + 100;
              this.vehicles.push({ id: 'redada_' + Date.now() + i, specKey: 'zeta', sprite: 'horizon_zeta', x: vx, y: vy, vx: 0, vy: 0, angle: Math.PI / 2, hp: 175, maxHp: 175, sirenOn: false, isPoliceAI: false, isCivilTraffic: true, repainted: false, hasRadio: false, turnCd: 0, honkCd: 0, panicTimer: 0, expireAt: this.tick + 80 });
            }
          }
        }
        // zonas especiales
        if (px < -80 && this.player.calenton > 0) {
          this.addCalenton(-0.25 * dt);
          if (!this._mtNote) { this._mtNote = true; this.notify('🌲', 'La pasma no sube al monte: aquí se te enfría el calentón', 'info'); }
        }
        if (px > -40) this._mtNote = false;
        if (px > WORLD_SIZE + 60 && !this._beachNote) { this._beachNote = true; this.notify('🏖', 'La Barceloneta: sol, chiringuitos y el Mediterráneo. La arena frena los coches', 'info'); }
        if (px < WORLD_SIZE) this._beachNote = false;
        if (px < -60 && !this._hillNote) { this._hillNote = true; this.notify('⛰', 'Tibidabo: carretera de curvas, Sagrat Cor y el parque de atracciones', 'info'); }
        if (px > 0) this._hillNote = false;
        AudioEngine.zoneMix(Math.max(0, Math.min(1, (px - 2800) / 700)) * (0.65 + 0.35 * Math.sin(this.tick * 0.7)), Math.max(0, Math.min(1, -px / 600)));
        // street HUD
        this._stT = (this._stT || 0) - dt;
        if (this._stT <= 0) {
          this._stT = 0.25;
          const ci = Math.floor(px / K), ri = Math.floor(py / K), onC = this.roadTileCols.includes(ci), onR = this.roadTileRows.includes(ri);
          let name = 'Acera', ow = '';
          if (px < 0) name = this.distToMtRoad(px, py) < 60 ? 'Carretera de les Aigües' : 'Monte · Tibidabo';
          else if (px > WORLD_SIZE) name = px < 2880 ? 'Passeig Marítim' : 'Platja de la Barceloneta';
          if (px < 0 || px > WORLD_SIZE) { /* zona especial */ }
          else if (onC && onR) name = this.rowNames[ri] + ' × ' + this.colNames[ci];
          else if (onC) { name = this.colNames[ci]; if (this.oneWayCols[ci] !== undefined) ow = this.oneWayCols[ci] > 0 ? ' ↓ ÚNICO' : ' ↑ ÚNICO'; }
          else if (onR) { name = this.rowNames[ri]; if (this.oneWayRows[ri] !== undefined) ow = this.oneWayRows[ri] === 0 ? ' → ÚNICO' : ' ← ÚNICO'; }
          let clk = '';
          if (this.timeOfDay === 'AUTO') { const hh = (8 + ((this.clock % 360) / 360) * 24) % 24; clk = ` · 🕒 ${String(Math.floor(hh)).padStart(2, '0')}:${String(Math.floor((hh % 1) * 60)).padStart(2, '0')}`; }
          const el = document.getElementById('hudStreet');
          if (el) el.textContent = `📍 ${name}${ow}${clk}`;
        }
        if (!pv) { this._inter = null; return; }
        const sp = Math.hypot(pv.vx, pv.vy), spec = VEHICLES[pv.specKey];
        const ci = Math.floor(pv.x / K), ri = Math.floor(pv.y / K), onC = this.roadTileCols.includes(ci), onR = this.roadTileRows.includes(ri);
        if (onC && onR) {
          const key = ci + ',' + ri;
          if (this._inter !== key) {
            this._inter = key;
            const axis = Math.abs(Math.cos(pv.angle)) > Math.abs(Math.sin(pv.angle)) ? 'H' : 'V';
            if (this.lightState(ci, ri, axis) === 'R' && sp > 60 && !spec.isPolice) this.infraction('red', 200, 1, '🚦 Semáforo en rojo');
          }
        } else this._inter = null;
        if (onC !== onR && !spec.isPolice) {
          const req = onC ? this.oneWayCols[ci] : this.oneWayRows[ri];
          const vertical = Math.abs(Math.sin(pv.angle)) > 0.7;
          if (req !== undefined && ((onC && vertical) || (onR && !vertical)) && Math.cos(pv.angle - req) < -0.5 && sp > 50) {
            this.wrongT = (this.wrongT || 0) + dt;
            if (this.wrongT > 0.9) { this.infraction('wrong', 150, 1, '⛔ Contramano en calle de dirección única'); this.wrongT = 0; }
          } else this.wrongT = 0;
        }
        // combustible
        if (pv.fuel === undefined) pv.fuel = 45 + Math.random() * 50;
        pv.fuel = Math.max(0, pv.fuel - (0.1 + 0.42 * Math.min(1, sp / spec.maxSpeed)) * dt);
        const nearSt = this.stations.find(st => Math.hypot(st.x - pv.x, st.y - pv.y) < 85);
        if (nearSt && sp < 45 && pv.fuel < 100 && this.player.pelas > 0) {
          const gain = Math.min(100 - pv.fuel, 10 * dt, this.player.pelas * 2);
          pv.fuel += gain; this._fuelPay = (this._fuelPay || 0) + gain * 0.5;
          if (this._fuelPay >= 1) { const c = Math.floor(this._fuelPay); this.player.pelas -= c; this._fuelPay -= c; this.updateHud(); }
          if (!pv.refueling) { pv.refueling = true; this.notify('⛽', 'Repostando… 1 PTA cada 2 %', 'info'); }
          if (pv.fuel >= 99.9) { this.notify('⛽', 'Depósito lleno', 'info'); pv.refueling = false; pv.lowWarn = false; }
        } else if (!nearSt) pv.refueling = false;
        if (pv.fuel < 20 && !pv.lowWarn) { pv.lowWarn = true; this.notify('⛽', 'Reserva: busca una gasolinera (zonas del descampado)', 'warn'); }
        if (pv.fuel <= 0 && !pv.emptyWarn) { pv.emptyWarn = true; this.notify('🛑', 'SIN GASOLINA. Empuja… o roba otro coche', 'danger'); }
        if (pv.fuel > 5) pv.emptyWarn = false;
        const fe = document.getElementById('hudFuel'); if (fe) fe.textContent = Math.round(pv.fuel);
      },

      // ===================== MONTAÑA Y PLAYA =====================
      mtRoad: [[0, 1104], [-200, 1104], [-360, 1050], [-520, 960], [-640, 850], [-600, 730], [-460, 670], [-340, 590], [-400, 470], [-560, 420], [-720, 470], [-840, 580], [-960, 660], [-1090, 620], [-1170, 560], [-1250, 520]],
      mtSpur: [[-640, 850], [-700, 1000], [-760, 1150], [-860, 1280], [-980, 1400], [-1040, 1470]],

      distToSeg(px, py, a, b) {
        const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
        let t = l2 ? ((px - a[0]) * dx + (py - a[1]) * dy) / l2 : 0; t = Math.max(0, Math.min(1, t));
        return Math.hypot(px - (a[0] + t * dx), py - (a[1] + t * dy));
      },
      distToMtRoad(x, y) {
        let d = 1e9;
        [this.mtRoad, this.mtSpur].forEach(rd => { for (let i = 0; i < rd.length - 1; i++) d = Math.min(d, this.distToSeg(x, y, rd[i], rd[i + 1])); });
        return d;
      },
      terrainMul(x, y) {
        if (x < 0) return this.distToMtRoad(x, y) > 70 ? 0.62 : 1;
        if (x > 2880 && x < shoreX(y)) return 0.58;
        return 1;
      },

      buildExtras() {
        Mundo.build(this);
        this.gore = []; this.corpses = []; this.popT = 0;
        let seed = 1234; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
        const mk = (o) => Object.assign({ neon: o.name, tag: '', wall: '#3b3022', roof: '#544532', neonColor: '#fbbf24', doorX: null, doorY: null }, o);
        this.buildings.push(
          mk({ id: 'trastero', type: 'tienda', roofKey: 'roof_trastero', name: 'EL TRASTERO', neon: 'EL TRASTERO · FERRETERÍA', tag: 'HERRAMIENTAS · ARMAS · BOTÍN', x: 1750, y: 1175, w: 320, h: 260, wall: '#3b3022', roof: '#544532', neonColor: '#fb923c', doorX: 1910, doorY: 1460 }),
          mk({ id: 'sagrat_cor', type: 'church', custom: 'church', name: 'TEMPLE DEL SAGRAT COR', tag: 'ENCENDER VELA', x: -1390, y: 200, w: 260, h: 260, neonColor: '#e5e7eb', doorX: -1260, doorY: 492, cooldown: 0 }),
          mk({ id: 'parc_tibidabo', type: 'park', custom: 'park', name: "PARC D'ATRACCIONS", tag: 'NORIA 100 PTA', x: -1280, y: 1500, w: 420, h: 360, neonColor: '#f472b6', doorX: -1070, doorY: 1478, cooldown: 0 }),
          mk({ id: 'mirador', type: 'mirador', custom: 'mirador', name: 'MIRADOR DE LES AIGÜES', tag: 'VISTAS', x: -300, y: 950, w: 80, h: 46, neonColor: '#7dd3fc', doorX: -260, doorY: 1018 }),
          mk({ id: 'chiri_1', type: 'chiringuito', custom: 'chiri', name: 'CHIRINGUITO LA GAVIOTA', tag: 'BOCATA 60 PTA', x: 3000, y: 380, w: 210, h: 120, neonColor: '#fde047', doorX: 3105, doorY: 520 }),
          mk({ id: 'chiri_2', type: 'chiringuito', custom: 'chiri', name: 'XIRINGUITO EL PORRÓN', tag: 'BOCATA 60 PTA', x: 3100, y: 1200, w: 210, h: 120, neonColor: '#fb923c', doorX: 3205, doorY: 1340 }),
          mk({ id: 'chiri_3', type: 'chiringuito', custom: 'chiri', name: 'BAR LA BARCA', tag: 'BOCATA 60 PTA', x: 3000, y: 2010, w: 210, h: 120, neonColor: '#38bdf8', doorX: 3105, doorY: 2150 }),
          // pack 07: edificios nuevos en la columna este (decorado, sin interior), cada uno en la fila de su barrio
          mk({ id: 'casa_cupula', type: 'decor', name: 'CASA DE LA CÚPULA', tag: 'MODERNISME', x: 2240, y: 310, w: 320, h: 210, wall: '#4a2a1f', roof: '#6b3a2a', neonColor: '#fca5a5' }),
          mk({ id: 'teatre_apolo', type: 'decor', name: 'TEATRE APOLO', tag: 'PARAL·LEL · REVISTA', x: 2240, y: 695, w: 320, h: 260, wall: '#3f2340', roof: '#5b3359', neonColor: '#f472b6' }),
          mk({ id: 'finca_eixample', type: 'decor', name: 'FINCA DEL EIXAMPLE', tag: 'CHAFLÁN', x: 2240, y: 1175, w: 320, h: 260, wall: '#4a3324', roof: '#6b4a33', neonColor: '#fdba74' }),
          mk({ id: 'mercat_boqueria', type: 'decor', name: 'MERCAT DE LA BOQUERIA', tag: 'LA RAMBLA', x: 2240, y: 2135, w: 320, h: 260, wall: '#3b3022', roof: '#544532', neonColor: '#facc15' }),
          mk({ id: 'carrer_call', type: 'decor', name: 'CARRER DEL CALL', tag: 'CIUTAT VELLA', x: 2240, y: 2615, w: 320, h: 260, wall: '#3d352e', roof: '#574b41', neonColor: '#fde68a' }),
          mk({ id: 'discoteca_nova', type: 'decor', name: 'DISCOTECA', tag: 'SÁBADO NOCHE', x: 2240, y: 1690, w: 320, h: 260, wall: '#2e1530', roof: '#46204a', neonColor: '#f0abfc' }),
          mk({ id: 'bar_port', type: 'decor', name: 'BAR DEL PORT', tag: 'TERRAZA', x: 2240, y: 3095, w: 320, h: 260, wall: '#3b3022', roof: '#544532', neonColor: '#fca5a5' }),
          // monumentos nuevos (pack 17): decorado, sin puerta ni acción
          mk({ id: 'sagrada_familia', type: 'decor', name: 'SAGRADA FAMÍLIA', tag: 'EN OBRAS', x: 1272, y: 22, w: 336, h: 150, wall: '#4a3f33', roof: '#6b5a48', neonColor: '#fde68a' }),
          mk({ id: 'monumento_colon', type: 'decor', name: 'MONUMENT A COLOM', tag: 'PORTAL DE LA PAU', x: 2305, y: 3590, w: 220, h: 140, wall: '#4a4338', roof: '#5f564a', neonColor: '#fde68a' }),
          // franja industrial del norte (pack 20): decorado, sin puerta ni acción
          mk({ id: 'fabrica_besos', type: 'decor', name: 'FÀBRICA DEL BESÒS', tag: 'TÈXTIL', x: 312, y: 18, w: 318, h: 150, wall: '#4a2f24', roof: '#6b4334', neonColor: '#fdba74' }),
          mk({ id: 'magatzem', type: 'decor', name: 'MAGATZEM', tag: 'NAU DE XAPA', x: 800, y: 18, w: 300, h: 150, wall: '#3f3f46', roof: '#52525b', neonColor: '#cbd5e1' }),
          mk({ id: 'subestacio', type: 'decor', name: 'SUBESTACIÓ', tag: 'FECSA', x: 1752, y: 26, w: 268, h: 140, wall: '#3f3f46', roof: '#52525b', neonColor: '#fde047' }),
          // pack 05: iglesia (franja norte), escuela (descampado del Paralelo) y fábrica textil (junto al puerto)
          mk({ id: 'esglesia', type: 'decor', name: 'PARRÒQUIA', tag: 'SANT ROC', x: 2232, y: 22, w: 330, h: 150, wall: '#4a3f33', roof: '#6b5a48', neonColor: '#fde68a' }),
          mk({ id: 'escola', type: 'decor', name: 'ESCOLA PÚBLICA', tag: 'EGB', x: 312, y: 1182, w: 336, h: 100, wall: '#4a3f33', roof: '#6b5a48', neonColor: '#fde68a' }),
          mk({ id: 'fabrica_textil', type: 'decor', name: 'FÀBRICA TÈXTIL', tag: 'TANCADA', x: 8, y: 3170, w: 160, h: 150, wall: '#4a2f24', roof: '#6b4334', neonColor: '#fdba74' }),
          // pack 21: viviendas de la franja oeste (decorado, sin puerta ni acción)
          mk({ id: 'ferreteria_clau', type: 'tienda', roofKey: 'roof_trastero', name: 'FERRETERIA EL CLAU', neon: 'EL CLAU · FERRETERÍA', tag: 'HERRAMIENTAS · ARMAS', x: 8, y: 330, w: 160, h: 150, wall: '#3b3022', roof: '#544532', neonColor: '#fb923c', doorX: 88, doorY: 505 }),
          mk({ id: 'garajes', type: 'decor', name: 'GARATGES', tag: 'LLOGUER', x: 8, y: 760, w: 160, h: 110, wall: '#4a3f33', roof: '#6b5a48', neonColor: '#cbd5e1' }),
          mk({ id: 'casa_abandonada', type: 'decor', name: 'CASA ABANDONADA', tag: 'OKUPA', x: 8, y: 1700, w: 160, h: 170, wall: '#3f3a33', roof: '#57514c', neonColor: '#a8a29e' }),
          mk({ id: 'bloque_hormigon', type: 'decor', name: 'BLOC DE PISOS', tag: 'BELLVITGE', x: 8, y: 2180, w: 160, h: 170, wall: '#4a3f33', roof: '#6b5a48', neonColor: '#fde68a' }),
          // La Mina: el solar del Besòs y la franja oeste se llenan de bloques de ladrillo (decorado)
          mk({ id: 'mina_ladrillo', type: 'decor', name: 'BLOC SANT RAMON', tag: 'LA MINA', x: 1740, y: 336, w: 180, h: 214, wall: '#4a3f33', roof: '#6b5a48', neonColor: '#fde68a' }),
          mk({ id: 'mina_balcones', type: 'decor', name: 'FINCA LA MINA', tag: 'LA MINA', x: 1940, y: 312, w: 150, h: 227, wall: '#4a3f33', roof: '#6b5a48', neonColor: '#fde68a' }),
          mk({ id: 'mina_ladrillo2', type: 'decor', name: 'BLOC SANT ADRIÀ', tag: 'LA MINA', x: 8, y: 520, w: 160, h: 190, wall: '#4a3f33', roof: '#6b5a48', neonColor: '#fde68a' }),
          mk({ id: 'mina_balcones2', type: 'decor', name: 'FINCA EL BESÒS', tag: 'LA MINA', x: 8, y: 884, w: 112, h: 166, wall: '#4a3f33', roof: '#6b5a48', neonColor: '#fde68a' })
        );
        // árboles y palmeras
        this.trees = []; this.treeGrid = {};
        const add = (t) => { this.trees.push(t); const k = Math.floor(t.x / 64) + ',' + Math.floor(t.y / 64); (this.treeGrid[k] = this.treeGrid[k] || []).push(t); };
        const inRect = (x, y, b, m) => x > b.x - m && x < b.x + b.w + m && y > b.y - m && y < b.y + b.h + m;
        const ext = this.buildings.filter(b => b.custom && b.x < 0);
        for (let gx = WORLD_X0 + 50; gx < -70; gx += 62) for (let gy = 50; gy < WORLD_H - 40; gy += 62) {
          const x = gx + (rnd() - 0.5) * 48, y = gy + (rnd() - 0.5) * 48;
          if (rnd() > 0.8) continue;
          if (this.distToMtRoad(x, y) < 72) continue;
          if (ext.some(b => inRect(x, y, b, 70))) continue;
          add({ x, y, r: 11, kind: rnd() < 0.25 ? 'rock' : 'pine', s: 0.8 + rnd() * 0.6 });
        }
        for (let y = 90; y < WORLD_H - 60; y += 150) add({ x: 2830, y: y + (rnd() - 0.5) * 20, r: 7, kind: 'palm', s: 1 });
        // sombrillas (decor)
        this.umbrellas = [];
        const cols = ['#ef4444', '#facc15', '#38bdf8', '#f472b6', '#22c55e', '#fb923c'];
        for (let i = 0; i < 46; i++) {
          const x = 2960 + rnd() * 640, y = 120 + rnd() * 2350;
          if (this.buildings.some(b => inRect(x, y, b, 60))) continue;
          this.umbrellas.push({ x, y, c: cols[(rnd() * cols.length) | 0], tw: rnd() < 0.5 });
        }
        // vehículos aparcados
        const pk = (key, x, y, angle, radio, spr) => { const spec = VEHICLES[key]; this.vehicles.push({ id: 'ext_' + this.vehicles.length, specKey: key, sprite: spr || spec.sprite, x, y, vx: 0, vy: 0, angle, hp: spec.maxHp, maxHp: spec.maxHp, sirenOn: false, isPoliceAI: false, isCivilTraffic: false, repainted: false, hasRadio: radio, turnCd: 0, honkCd: 0, panicTimer: 0 }); };
        pk('santana', -150, 1090, Math.PI, true); pk('montesa', -620, 880, -Math.PI / 2, false); pk('bultaco', -1010, 640, 2.8, false);
        pk('seat1430', -1000, 1440, 0.6, true, 'seat1430_blue'); pk('derbi', -1180, 1470, 0, false);
        pk('avia', 2720, 1320, Math.PI / 2, true); pk('taxi', 2700, 700, -Math.PI / 2, true); pk('derbi', 2740, 1960, Math.PI / 2, false); pk('familiar', 2710, 2330, -Math.PI / 2, true);
        // gente
        const addPed = (x, y, i) => this.peds.push({ free: true, id: 'xped_' + i, role: 'civil', charRole: 'civil', x, y, angle: (Math.floor(rnd() * 4) * Math.PI) / 2, walkPhase: rnd() * 4, hp: 55, maxHp: 55, moveTimer: 1 + rnd() * 2, shootCd: 0, strafeDir: 1, aiState: 'patrol', stateTimer: 0, targetBooth: null });
        for (let i = 0; i < 16; i++) { const x = 2900 + rnd() * 700, y = 150 + rnd() * 2300; if (!this.collidesWorld(x, y, 12)) addPed(x, y, i); }
        for (let i = 0; i < 6; i++) { const x = -150 - rnd() * 900, y = 600 + rnd() * 600; if (!this.collidesWorld(x, y, 12)) addPed(x, y, 40 + i); }
      },

      drawCustomBuilding(ctx, b) {
        const x = b.x, y = b.y, w = b.w, h = b.h, cx = x + w / 2, cy = y + h / 2;
        if (!(b.custom === 'church' && ENV.ok('env_templo'))) { ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x + 12, y + 12, w, h); }
        if (b.custom === 'church' && ENV.ok('env_templo')) {
          ctx.drawImage(ENV.env_templo, x, y, w, h);
        } else if (b.custom === 'church') {
          ctx.fillStyle = '#cbbf9f'; ctx.fillRect(x + 80, y, 100, h); ctx.fillRect(x, y + 80, w, 100);
          ctx.fillStyle = '#b3a785'; ctx.fillRect(x + 90, y + 10, 80, h - 20); ctx.fillRect(x + 10, y + 90, w - 20, 80);
          ctx.strokeStyle = '#6b6350'; ctx.lineWidth = 2; ctx.strokeRect(x + 80, y, 100, h); ctx.strokeRect(x, y + 80, w, 100);
          [[x + 38, y + 38], [x + w - 38, y + 38], [x + 38, y + h - 38], [x + w - 38, y + h - 38]].forEach(([tx, ty]) => {
            const g = ctx.createRadialGradient(tx - 4, ty - 4, 2, tx, ty, 26); g.addColorStop(0, '#f1ead2'); g.addColorStop(1, '#a69a78');
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(tx, ty, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          });
          const dg = ctx.createRadialGradient(cx - 10, cy - 10, 6, cx, cy, 62); dg.addColorStop(0, '#7a9a8e'); dg.addColorStop(1, '#3f5f55');
          ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(cx, cy, 60, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#e5e7eb'; ctx.beginPath(); ctx.arc(cx, cy, 14, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy - 24); ctx.lineTo(cx, cy + 12); ctx.moveTo(cx - 12, cy - 12); ctx.lineTo(cx + 12, cy - 12); ctx.stroke();
        } else if (b.custom === 'park') {
          ctx.fillStyle = '#2f3b2e'; ctx.fillRect(x, y, w, h);
          ctx.strokeStyle = '#f472b6'; ctx.lineWidth = 3; ctx.setLineDash([12, 8]); ctx.strokeRect(x + 6, y + 6, w - 12, h - 12); ctx.setLineDash([]);
          const wx = cx + 40, wy = cy, R = 92, ang = this.tick * 0.22;
          if (ENV.ok('env_noria')) { ENV.fit(ctx, 'env_noria', wx, wy - 10, 250, 250); ENV.fit(ctx, 'env_carrusel', x + 96, y + 112, 130, 130); [[x + 40, y + h - 70], [x + 150, y + h - 70], [x + w - 80, y + h - 70]].forEach(([sx, sy], i) => { ctx.fillStyle = ['#f472b6', '#38bdf8', '#facc15'][i]; ctx.fillRect(sx, sy, 56, 36); ctx.fillStyle = '#1e293b'; ctx.fillRect(sx + 6, sy + 14, 44, 20); }); } else {
          ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.arc(wx + 14, wy + 14, R, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#e5e7eb'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(wx, wy, R, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(wx, wy, R * 0.55, 0, Math.PI * 2); ctx.stroke();
          const cabs = ['#ef4444', '#facc15', '#38bdf8', '#22c55e', '#f472b6', '#fb923c'];
          for (let i = 0; i < 12; i++) {
            const a = ang + i * Math.PI / 6;
            ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + Math.cos(a) * R, wy + Math.sin(a) * R); ctx.stroke();
            ctx.fillStyle = cabs[i % 6]; ctx.fillRect(wx + Math.cos(a) * R - 7, wy + Math.sin(a) * R - 6, 14, 12);
          }
          ctx.fillStyle = '#94a3b8'; ctx.beginPath(); ctx.arc(wx, wy, 9, 0, Math.PI * 2); ctx.fill();
          // tiovivo
          const tx = x + 100, ty = y + 120;
          ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.arc(tx + 8, ty + 8, 56, 0, Math.PI * 2); ctx.fill();
          for (let i = 0; i < 12; i++) { ctx.fillStyle = i % 2 ? '#fef3c7' : '#dc2626'; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.arc(tx, ty, 56, i * Math.PI / 6 + ang * 0.6, (i + 1) * Math.PI / 6 + ang * 0.6); ctx.closePath(); ctx.fill(); }
          ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(tx, ty, 8, 0, Math.PI * 2); ctx.fill();
          // casetas
          [[x + 40, y + h - 70], [x + 150, y + h - 70], [x + w - 80, y + h - 70]].forEach(([sx, sy], i) => { ctx.fillStyle = ['#f472b6', '#38bdf8', '#facc15'][i]; ctx.fillRect(sx, sy, 56, 36); ctx.fillStyle = '#1e293b'; ctx.fillRect(sx + 6, sy + 14, 44, 20); });
          }
        } else if (b.custom === 'mirador') {
          ctx.fillStyle = '#6b7280'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#9ca3af'; ctx.fillRect(x + 4, y + 4, w - 8, h - 8);
          ctx.fillStyle = '#7dd3fc'; ctx.fillRect(x + 8, y + h - 12, w - 16, 5);
        } else if (b.custom === 'chiri' && ENV.ok('env_chiri')) {
          ctx.drawImage(ENV.env_chiri, x - 10, y - 10, w + 20, h + 20);
          ctx.fillStyle = b.neonColor; ctx.fillRect(x + 10, y + h - 6, w - 20, 4);
        } else if (b.custom === 'chiri') {
          ctx.fillStyle = '#8b6a3e'; ctx.fillRect(x - 18, y - 12, w + 36, h + 34);
          ctx.fillStyle = '#a07a47'; for (let i = 0; i < w + 36; i += 14) ctx.fillRect(x - 18 + i, y - 12, 2, h + 34);
          ctx.fillStyle = '#c9a15a'; ctx.fillRect(x, y, w, h);
          for (let i = 0; i < w; i += 12) { ctx.fillStyle = i % 24 ? '#b88a42' : '#d4ad66'; ctx.fillRect(x + i, y, 12, h); }
          ctx.strokeStyle = '#6b4f27'; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h);
          ctx.fillStyle = b.neonColor; ctx.fillRect(x + 10, y + h - 28, w - 20, 5);
        }
        ctx.fillStyle = 'rgba(10,10,14,0.84)'; ctx.fillRect(cx - 82, y + h + 6, 164, 17);
        ctx.fillStyle = b.neonColor; ctx.font = 'bold 10px Share Tech Mono'; ctx.textAlign = 'center';
        ctx.fillText(b.name, cx, y + h + 18);
        if (b.doorX !== null) { ctx.fillStyle = b.neonColor + '33'; ctx.beginPath(); ctx.arc(b.doorX, b.doorY, 24, 0, Math.PI * 2); ctx.fill(); }
      },

      renderTerrain(ctx, w, h) {
        const cam = this.camera, z = cam.zoom, hw = w / 2 / z + 120, hh = h / 2 / z + 120;
        const x0 = cam.x - hw, x1 = cam.x + hw, y0 = Math.max(0, cam.y - hh), y1 = Math.min(WORLD_H, cam.y + hh);
        if (!this.patForest) {
          const mkPat = (base, spots) => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 128, 128); let sd = 99; for (let i = 0; i < 130; i++) { sd = (sd * 16807) % 2147483647; const px = sd % 128; sd = (sd * 16807) % 2147483647; const py = sd % 128; g.fillStyle = spots[i % spots.length]; g.fillRect(px, py, 2 + (i % 3), 2 + (i % 2)); } return ctx.createPattern(c, 'repeat'); };
          this.patForest = mkPat('#27432c', ['#1f3a25', '#315a34', '#3b5d3a', '#4a3d2a']);
          this.patSand = mkPat('#e0c48a', ['#d4b57a', '#ecd5a0', '#cfae72']);
          const cp = new Path2D();
          for (let k = 1; k <= 7; k++) { for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 2, r = 210 * k + 40 * Math.sin(a * 3 + k) + 25 * Math.sin(a * 5 + k * 2); const px = -1250 + Math.cos(a) * r * 1.25, py = 400 + Math.sin(a) * r * 1.05; i ? cp.lineTo(px, py) : cp.moveTo(px, py); } cp.closePath(); }
          this.mtContours = cp;
        }
        // montaña
        if (x0 < 0) {
          const ax = Math.max(WORLD_X0, x0), bx = Math.min(0, x1);
          if (!City25.drawMountain(ctx, ax, y0, bx, y1)) { ctx.fillStyle = this.patForest; ctx.fillRect(ax, y0, bx - ax, y1 - y0); }
          const lg = ctx.createLinearGradient(0, 0, WORLD_X0, 0); lg.addColorStop(0, 'rgba(60,80,60,0)'); lg.addColorStop(1, 'rgba(90,86,74,0.55)');
          ctx.fillStyle = lg; ctx.fillRect(ax, y0, bx - ax, y1 - y0);
          ctx.save(); ctx.beginPath(); ctx.rect(ax, y0, bx - ax, y1 - y0); ctx.clip();
          ctx.strokeStyle = 'rgba(0,0,0,0.13)'; ctx.lineWidth = 3; ctx.stroke(this.mtContours); ctx.restore();
          const road = (pts, wd) => {
            ctx.beginPath(); pts.forEach((p, i) => { if (!i) ctx.moveTo(p[0], p[1]); else { const q = pts[i - 1]; ctx.quadraticCurveTo(q[0], q[1], (q[0] + p[0]) / 2, (q[1] + p[1]) / 2); } }); const l = pts[pts.length - 1]; ctx.lineTo(l[0], l[1]);
            ctx.lineJoin = 'round'; ctx.lineCap = 'round'; const ag = City25.arcen(ctx); ctx.strokeStyle = ag || '#5a5340'; ctx.lineWidth = wd + (ag ? 26 : 12); ctx.stroke();
            ctx.strokeStyle = '#2c2d31'; ctx.lineWidth = wd; ctx.stroke();
            ctx.strokeStyle = 'rgba(230,230,200,0.55)'; ctx.lineWidth = 3; ctx.setLineDash([22, 18]); ctx.stroke(); ctx.setLineDash([]);
          };
          City25.drawMtPaths(ctx);
          road(this.mtRoad, 84); road(this.mtSpur, 70);
          // transición con la ciudad
          const tg = ctx.createLinearGradient(-70, 0, 0, 0); tg.addColorStop(0, 'rgba(104,100,96,0)'); tg.addColorStop(1, 'rgba(104,100,96,0.9)');
          ctx.fillStyle = tg; ctx.fillRect(-70, y0, 70, y1 - y0);
        }
        if (!this._envTiles && ENV.ok('tile_arena') && ENV.ok('tile_pinos')) { this._envTiles = true; const mk = (k) => { const c = document.createElement('canvas'); c.width = c.height = 256; c.getContext('2d').drawImage(ENV[k], 0, 0, 256, 256); return ctx.createPattern(c, 'repeat'); }; this.patSand = mk('tile_arena'); this.patForest = mk('tile_pinos'); }
        // paseo y playa
        if (x1 > WORLD_SIZE) {
          const ax = Math.max(WORLD_SIZE, x0), bx = Math.min(WORLD_X1, x1);
          // paseo + arena + mar: horneado en franjas (City25.drawShore). Si no está listo, vía antigua.
          const shoreDone = City25.drawShore(ctx, x0, x1, y0, y1, this.tick);
          // paseo (baldosas)
          const pano = (City25.groundSig() && City25.tex('losa_piedra')) || SpriteAtlas.tex.tile_panot;
          if (!shoreDone) for (let c = 27; c <= 29; c++) { const tx = c * TILE_SIZE; if (tx + TILE_SIZE < x0 || tx > x1) continue; for (let r = Math.max(0, Math.floor(y0 / TILE_SIZE)); r <= Math.min(39, Math.floor(y1 / TILE_SIZE)); r++) ctx.drawImage(pano, tx, r * TILE_SIZE, TILE_SIZE, TILE_SIZE); }
          if (!shoreDone) { ctx.fillStyle = 'rgba(40,36,30,0.65)'; ctx.fillRect(2880, y0, 6, y1 - y0); }
          const sx0 = Math.max(2886, ax);
          if (!shoreDone && !City25.drawSand(ctx, sx0, y0, Math.min(bx, 4000) - sx0, y1 - y0)) { ctx.fillStyle = this.patSand; ctx.fillRect(sx0, y0, Math.min(bx, 4000) - sx0, y1 - y0); }
          // mar
          const poly = (off) => { ctx.beginPath(); ctx.moveTo(bx + 10, y0); for (let y = y0; y <= y1 + 24; y += 24) ctx.lineTo(shoreX(Math.min(y, WORLD_H)) + off, y); ctx.lineTo(bx + 10, y1 + 24); ctx.closePath(); };
          if (!shoreDone && !City25.drawSea(ctx, poly, y0, y1, this.tick)) {
          ctx.save(); ctx.fillStyle = 'rgba(150,120,70,0.5)'; poly(-26 + Math.sin(this.tick * 0.8) * 8); ctx.fill(); ctx.restore();
          const sg = ctx.createLinearGradient(3680, 0, WORLD_X1, 0); sg.addColorStop(0, '#46b9c6'); sg.addColorStop(0.3, '#2a86b0'); sg.addColorStop(1, '#0d3b6e');
          ctx.fillStyle = sg; poly(0); ctx.fill();
          ctx.save(); poly(0); ctx.clip();
          ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 2;
          for (let i = 0; i < 70; i++) { const wy = y0 + ((i * 97) % Math.max(1, (y1 - y0))); const wx = 3760 + ((i * 53) % 340) + Math.sin(this.tick * 0.6 + i) * 14; ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + 22, wy + Math.sin(this.tick + i) * 3); ctx.stroke(); }
          ctx.restore();
          ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 5; ctx.beginPath();
          for (let y = y0; y <= y1 + 24; y += 24) { const sxp = shoreX(Math.min(y, WORLD_H)) - 4 + Math.sin(this.tick * 1.1 + y * 0.02) * 6; y === y0 ? ctx.moveTo(sxp, y) : ctx.lineTo(sxp, y); }
          ctx.stroke(); }
          City25.drawBeachDecor(ctx, x0, x1, y0, y1);
          // toallas y sombrillas
          (this.umbrellas || []).forEach(u => {
            if (u.x < x0 - 40 || u.x > x1 + 40 || u.y < y0 - 40 || u.y > y1 + 40) return;
            if (City25.drawUmbrella(ctx, u)) return;
            if (u.tw) { ctx.fillStyle = u.c; ctx.fillRect(u.x + 14, u.y + 8, 30, 14); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(u.x + 14, u.y + 14, 30, 3); }
            if (ENV.ok('env_parasol')) { ENV.fit(ctx, 'env_parasol', u.x + 8, u.y + 8, 64, 64); return; }
            ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(u.x + 6, u.y + 6, 24, 24, 0, 0, Math.PI * 2); ctx.fill();
            for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#f8fafc' : u.c; ctx.beginPath(); ctx.moveTo(u.x, u.y); ctx.arc(u.x, u.y, 24, i * Math.PI / 4, (i + 1) * Math.PI / 4); ctx.closePath(); ctx.fill(); }
          });
          // barca de pesca
          const bx2 = 3930, by2 = 900 + Math.sin(this.tick * 0.9) * 6;
          if (Math.abs(bx2 - cam.x) < hw + 80 && Math.abs(by2 - cam.y) < hh + 80 && !City25.drawBoat(ctx, bx2, by2, this.tick)) { ctx.fillStyle = '#7c2d12'; ctx.beginPath(); ctx.ellipse(bx2, by2, 60, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#f1f5f9'; ctx.fillRect(bx2 - 14, by2 - 10, 30, 20); ctx.fillStyle = '#0ea5e9'; ctx.fillRect(bx2 - 10, by2 - 7, 22, 6); }
        }
      },

      renderCanopy(ctx) {
        if (!this.trees) return;
        if (City25.drawForest(ctx, this)) return;
        const cam = this.camera, hw = this.canvas.width / 2 / cam.zoom + 60, hh = this.canvas.height / 2 / cam.zoom + 60;
        for (let i = 0; i < this.trees.length; i++) {
          const t = this.trees[i];
          if (Math.abs(t.x - cam.x) > hw || Math.abs(t.y - cam.y) > hh) continue;
          if (t.kind === 'rock') { ctx.fillStyle = '#6b6b70'; ctx.beginPath(); ctx.ellipse(t.x, t.y, 15 * t.s, 12 * t.s, 0.5, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#8a8a90'; ctx.beginPath(); ctx.ellipse(t.x - 3, t.y - 3, 8 * t.s, 6 * t.s, 0.5, 0, Math.PI * 2); ctx.fill(); continue; }
          if (t.kind === 'palm') {
            ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.arc(t.x + 8, t.y + 8, 22, 0, Math.PI * 2); ctx.fill();
            for (let k = 0; k < 9; k++) { const a = k * Math.PI * 2 / 9 + 0.3 + Math.sin(this.tick * 0.8 + t.y) * 0.05; ctx.strokeStyle = k % 2 ? '#2f7d32' : '#3f9a3e'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(t.x, t.y); ctx.lineTo(t.x + Math.cos(a) * 26, t.y + Math.sin(a) * 26); ctx.stroke(); }
            ctx.fillStyle = '#7a5a34'; ctx.beginPath(); ctx.arc(t.x, t.y, 4, 0, Math.PI * 2); ctx.fill();
            continue;
          }
          if (t.kind === 'pine' && ENV.ok('env_pino')) { const sz = 78 * t.s; ENV.fit(ctx, 'env_pino', t.x + Math.sin(this.tick * 0.9 + t.x * 0.01), t.y, sz, sz); continue; }
          const R = 27 * t.s, sway = Math.sin(this.tick * 0.9 + t.x * 0.01) * 1.2;
          ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.arc(t.x + 9, t.y + 10, R, 0, Math.PI * 2); ctx.fill();
          const g = ctx.createRadialGradient(t.x - R * 0.3 + sway, t.y - R * 0.3, 2, t.x + sway, t.y, R);
          g.addColorStop(0, '#4f8a4a'); g.addColorStop(0.65, '#2f6a35'); g.addColorStop(1, '#1d4a27');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(t.x + sway, t.y, R, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(120,180,100,0.35)'; ctx.beginPath(); ctx.arc(t.x - R * 0.3 + sway, t.y - R * 0.3, R * 0.4, 0, Math.PI * 2); ctx.fill();
        }
      },

      renderRoadMarkings(ctx) {
        const K = TILE_SIZE, cam = this.camera;
        // pasos de cebra + líneas de detención, junto a los semáforos
        ctx.save();
        this.roadTileCols.forEach(c => this.roadTileRows.forEach(r => {
          const cx = c * K + 48, cy = r * K + 48;
          if (Math.abs(cx - cam.x) > 760 || Math.abs(cy - cam.y) > 560) return;
          ctx.fillStyle = 'rgba(238,238,226,0.86)';
          for (let k = 0; k < 6; k++) {
            const o = 10 + k * 13.4;
            ctx.fillRect(c * K - 23, r * K + o, 24, 7); ctx.fillRect(c * K + K - 1, r * K + o, 24, 7);
            ctx.fillRect(c * K + o, r * K - 23, 7, 24); ctx.fillRect(c * K + o, r * K + K - 1, 7, 24);
          }
          ctx.fillStyle = 'rgba(238,238,226,0.7)';
          ctx.fillRect(c * K - 29, r * K + 50, 4, 44); ctx.fillRect(c * K + K + 25, r * K + 2, 4, 44);
          ctx.fillRect(c * K + 2, r * K - 29, 44, 4); ctx.fillRect(c * K + 50, r * K + K + 25, 44, 4);
        }));
        ctx.restore();
        ctx.save(); ctx.fillStyle = 'rgba(235,235,225,0.5)';
        const arrow = (x, y, ang) => { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-8, -11); ctx.lineTo(-3, 0); ctx.lineTo(-8, 11); ctx.closePath(); ctx.fill(); ctx.restore(); };
        for (const c in this.oneWayCols) {
          const x = c * K + K / 2; if (Math.abs(x - cam.x) > 900) continue;
          for (let y = Math.floor((cam.y - 650) / 192) * 192 + 96; y < cam.y + 650; y += 192) {
            if (y < 0 || y > WORLD_H) continue;
            if (this.roadTileRows.some(r => Math.abs(y - (r * K + K / 2)) < 78)) continue;
            arrow(x, y, this.oneWayCols[c]);
          }
        }
        for (const r in this.oneWayRows) {
          const y = r * K + K / 2; if (Math.abs(y - cam.y) > 700) continue;
          for (let x = Math.floor((cam.x - 900) / 192) * 192 + 96; x < cam.x + 900; x += 192) {
            if (x < 0 || x > WORLD_SIZE) continue;
            if (this.roadTileCols.some(c => Math.abs(x - (c * K + K / 2)) < 78)) continue;
            arrow(x, y, this.oneWayRows[r]);
          }
        }
        ctx.restore();
      },

      renderStations(ctx) {
        const cam = this.camera, pv = this.player.inVehicle;
        this.stations.forEach(st => {
          if (Math.abs(st.x - cam.x) > 900 || Math.abs(st.y - cam.y) > 650) return;
          if (!City25.drawStation(ctx, st)) {
          ctx.fillStyle = 'rgba(20,20,24,0.55)'; ctx.fillRect(st.x - 78, st.y - 46, 156, 92);
          ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2; ctx.setLineDash([10, 8]); ctx.strokeRect(st.x - 78, st.y - 46, 156, 92); ctx.setLineDash([]);
          [-44, 44].forEach(dx => {
            ctx.fillStyle = '#1f2937'; ctx.fillRect(st.x + dx - 8, st.y - 20, 16, 40);
            ctx.fillStyle = '#dc2626'; ctx.fillRect(st.x + dx - 6, st.y - 18, 12, 14);
            ctx.fillStyle = '#f8fafc'; ctx.fillRect(st.x + dx - 6, st.y - 2, 12, 6);
            ctx.fillStyle = '#facc15'; ctx.fillRect(st.x + dx - 2, st.y + 8, 4, 8);
          });
          }
          if (!City25.on) {
          ctx.fillStyle = 'rgba(8,8,12,0.85)'; ctx.fillRect(st.x - 52, st.y - 66, 104, 16);
          ctx.fillStyle = '#facc15'; ctx.font = 'bold 11px Chakra Petch'; ctx.textAlign = 'center';
          ctx.fillText('⛽ GASOLINERA 24H', st.x, st.y - 54);
          }
          if (pv && Math.hypot(st.x - pv.x, st.y - pv.y) < 85) { ctx.strokeStyle = 'rgba(74,222,128,0.8)'; ctx.lineWidth = 3; ctx.strokeRect(st.x - 80, st.y - 48, 160, 96); }
        });
      },

      renderTrafficLights(ctx) {
        if (!this.lights) this.buildLights();
        const cam = this.camera;
        const head = (x, y, st) => {
          if (City25.drawSemaforo(ctx, x, y, st)) return;
          ctx.fillStyle = '#0b0b0e'; ctx.fillRect(x - 4.5, y - 11, 9, 22);
          [['R', '#ef4444', -6], ['Y', '#fbbf24', 0], ['G', '#22c55e', 6]].forEach(([k, col, dy]) => {
            const on = st === k;
            ctx.fillStyle = on ? col : 'rgba(60,60,66,0.9)';
            ctx.beginPath(); ctx.arc(x, y + dy, 2.6, 0, Math.PI * 2); ctx.fill();
            if (on) { ctx.fillStyle = col.replace(')', ',0.25)').replace('#', '#'); ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.arc(x, y + dy, 8, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
          });
        };
        this.lights.forEach(L => {
          if (Math.abs(L.x - cam.x) > this.canvas.width / 2 / cam.zoom + 130 || Math.abs(L.y - cam.y) > this.canvas.height / 2 / cam.zoom + 130) return;
          const v = this.lightState(L.c, L.r, 'V'), h = this.lightState(L.c, L.r, 'H');
          head(L.x - 58, L.y - 58, v); head(L.x + 58, L.y + 58, v);
          head(L.x + 58, L.y - 58, h); head(L.x - 58, L.y + 58, h);
        });
      },

      spawnSparks(x, y, n, baseAng, spread) {
        for (let i = 0; i < n; i++) {
          const a = baseAng + (Math.random() - 0.5) * spread * 2, sp = 140 + Math.random() * 260;
          this.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.28 + Math.random() * 0.3, color: Math.random() < 0.5 ? '#ffd27a' : '#fff3c4', size: 2, spark: true });
        }
      },

      spawnFlashLight(x, y, r, rgb, life) {
        (this.flashLights = this.flashLights || []).push({ x, y, r, color: rgb, life, max: life });
      },

      updateFx(dt, px, py) {
        this.flashLights = (this.flashLights || []).filter(f => (f.life -= dt) > 0);
        this.shockwaves = (this.shockwaves || []).filter(s => { s.life -= dt; s.r += 430 * dt; return s.life > 0; });
        this.vehicles.forEach(v => {
          if (Math.abs(v.x - this.camera.x) > 700 || Math.abs(v.y - this.camera.y) > 500) return;
          const r = v.hp / v.maxHp;
          if (r < 0.45 && Math.random() < dt * (r < 0.2 ? 14 : 6)) {
            const hx = v.x + Math.cos(v.angle) * 20, hy = v.y + Math.sin(v.angle) * 20;
            if (r < 0.2) this.particles.push({ x: hx, y: hy, vx: (Math.random() - 0.5) * 20, vy: -20 - Math.random() * 20, life: 0.5, color: 'rgba(255,140,40,0.85)', size: 8, glow: true });
            this.spawnSmoke(hx, hy, 'rgba(35,35,40,0.55)', 9);
          }
        });
        const pv = this.player.inVehicle;
        if (pv) {
          const sp = Math.hypot(pv.vx, pv.vy);
          if (sp > 40 && Math.random() < dt * 10) this.spawnSmoke(pv.x - Math.cos(pv.angle) * 30, pv.y - Math.sin(pv.angle) * 30, 'rgba(200,200,205,0.22)', 5);
        }
        if (!AudioEngine.ambSrc && AudioEngine.enabled && AudioEngine.ctx) AudioEngine.startAmbience();
        this.updateTraffic(dt, px, py);
      },

      buildPuddles() {
        this.puddles = [];
        let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
        this.roadTileCols.forEach(c => { for (let i = 0; i < 10; i++) this.puddles.push({ x: c * TILE_SIZE + 16 + rnd() * (TILE_SIZE - 32), y: rnd() * WORLD_H, rx: 12 + rnd() * 16, ry: 6 + rnd() * 7 }); });
        this.roadTileRows.forEach(r => { for (let i = 0; i < 10; i++) this.puddles.push({ x: rnd() * WORLD_SIZE, y: r * TILE_SIZE + 16 + rnd() * (TILE_SIZE - 32), rx: 12 + rnd() * 16, ry: 6 + rnd() * 7 }); });
      },

      renderPuddles(ctx) {
        if (this.rainAmt < 0.12) return;
        if (!this.puddles) this.buildPuddles();
        const a = Math.min(1, this.rainAmt * 1.4);
        this.puddles.forEach(p => {
          if (Math.abs(p.x - this.camera.x) > 900 || Math.abs(p.y - this.camera.y) > 650) return;
          ctx.fillStyle = `rgba(18, 30, 52, ${a * 0.5})`;
          ctx.beginPath(); ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = `rgba(150, 180, 220, ${a * 0.16})`;
          ctx.beginPath(); ctx.ellipse(p.x - p.rx * 0.2, p.y - p.ry * 0.25, p.rx * 0.6, p.ry * 0.4, 0, 0, Math.PI * 2); ctx.fill();
          const rp = ((this.tick * 0.9 + p.x * 0.013) % 1);
          ctx.strokeStyle = `rgba(200, 220, 255, ${a * 0.35 * (1 - rp)})`; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.ellipse(p.x, p.y, p.rx * rp, p.ry * rp, 0, 0, Math.PI * 2); ctx.stroke();
        });
      },

      renderColorFx(w, h, sx, sy) {
        const ctx = this.ctx, z = this.camera.zoom, cam = this.camera;
        const eff = Math.min(1, this.darkness + this.rainAmt * 0.28);
        const inView = (x, y, m = 300) => Math.abs(x - cam.x) < w / 2 / z + m && Math.abs(y - cam.y) < h / 2 / z + m;
        const glow = (x, y, r, rgb, a) => {
          const g = ctx.createRadialGradient(x, y, 0, x, y, r);
          g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
          ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
        };
        ctx.save();
        ctx.translate(w / 2 + sx, h / 2 + sy); ctx.scale(z, z); ctx.translate(-cam.x, -cam.y);
        ctx.globalCompositeOperation = 'lighter';
        this.vehicles.forEach(v => {
          if (!inView(v.x, v.y)) return;
          const fx = Math.cos(v.angle), fy = Math.sin(v.angle);
          if (v.sirenOn) {
            const red = Math.floor(this.tick * 11) % 2 === 0;
            glow(v.x, v.y, 95, red ? '255,40,40' : '60,140,255', 0.18 + 0.2 * eff);
          }
          if (eff > 0.2) {
            const k = Math.min(1, (eff - 0.2) / 0.5);
            glow(v.x + fx * 28 - fy * 8, v.y + fy * 28 + fx * 8, 20, '255,240,200', 0.3 * k);
            glow(v.x + fx * 28 + fy * 8, v.y + fy * 28 - fx * 8, 20, '255,240,200', 0.3 * k);
            glow(v.x - fx * 29 - fy * 8, v.y - fy * 29 + fx * 8, 11, '255,30,30', 0.4 * k);
            glow(v.x - fx * 29 + fy * 8, v.y - fy * 29 - fx * 8, 11, '255,30,30', 0.4 * k);
          }
        });
        if (eff > 0.15) {
          this.buildings.forEach(b => {
            if (!inView(b.x + b.w / 2, b.y + b.h / 2, 400)) return;
            glow(b.x + b.w / 2, b.y + b.h - 6, Math.max(b.w * 0.6, 130), hex2rgb(b.neonColor), 0.1 + 0.26 * eff);
          });
        }
        if (this.rainAmt > 0.2 && eff > 0.15) {
          this.streetlights.forEach(sl => {
            if (!inView(sl.x, sl.y)) return;
            ctx.save(); ctx.translate(sl.x, sl.y + 26); ctx.scale(1, 2.3);
            glow(0, 0, 38, '255,170,80', 0.34 * this.rainAmt * eff); ctx.restore();
          });
        }
        (this.flashLights || []).forEach(f => glow(f.x, f.y, f.r, f.color, 0.75 * f.life / f.max));
        ctx.globalCompositeOperation = 'source-over';
        (this.shockwaves || []).forEach(sw => {
          ctx.strokeStyle = `rgba(255, 210, 140, ${Math.max(0, sw.life * 1.4)})`; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2); ctx.stroke();
        });
        ctx.restore();

        const pv = this.player.inVehicle;
        if (pv) {
          const ratio = Math.hypot(pv.vx, pv.vy) / (VEHICLES[pv.specKey].maxSpeed * 0.95);
          if (ratio > 0.82) {
            ctx.save(); ctx.strokeStyle = `rgba(255,255,255,${0.07 * (ratio - 0.8) * 5})`; ctx.lineWidth = 1.4; ctx.beginPath();
            for (let i = 0; i < 22; i++) {
              const a = i * 0.2856 + this.tick * 0.2, r0 = Math.min(w, h) * (0.42 + (i % 3) * 0.06), r1 = r0 + 60 + (i % 4) * 25;
              ctx.moveTo(w / 2 + Math.cos(a) * r0, h / 2 + Math.sin(a) * r0); ctx.lineTo(w / 2 + Math.cos(a) * r1, h / 2 + Math.sin(a) * r1);
            }
            ctx.stroke(); ctx.restore();
          }
        }
        const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.38, w / 2, h / 2, Math.max(w, h) * 0.78);
        vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(8,6,14,${0.4 + 0.2 * eff})`);
        ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
        ctx.save(); ctx.globalCompositeOperation = 'soft-light';
        ctx.fillStyle = `rgba(255,160,90,${0.14 * (1 - eff)})`; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = `rgba(80,110,255,${0.16 * eff})`; ctx.fillRect(0, 0, w, h);
        ctx.restore();
      },

      spawnBlood(x, y) {
        for (let i = 0; i < 6; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 25 + Math.random() * 55;
          this.particles.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 0.35, color: '#dc2626', size: 4 });
        }
      },

      spawnSmoke(x, y, color = 'rgba(215, 215, 220, 0.45)', size = 8) {
        this.particles.push({
          x: x + (Math.random() - 0.5) * 8, y: y + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * 26, vy: (Math.random() - 0.5) * 26,
          life: 0.48, color, size
        });
      },

      spawnExplosion(x, y) {
        Cine.onBoom(x, y);
        this.camera.shake = 14;
        AudioEngine.playExplosion();
        this.skidMarks.push({ x, y, life: 16.0, isScorch: true });
        for (let i = 0; i < 20; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 40 + Math.random() * 140;
          this.particles.push({
            x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
            life: 0.65, color: i % 2 === 0 ? '#f97316' : '#facc15', size: 10, glow: true
          });
        }
        this.spawnFlashLight(x, y, 280, '255,170,70', 0.5);
        (this.shockwaves = this.shockwaves || []).push({ x, y, r: 12, life: 0.45 });
        for (let i = 0; i < 12; i++) {
          this.particles.push({ x: x + (Math.random() - 0.5) * 22, y: y + (Math.random() - 0.5) * 22,
            vx: (Math.random() - 0.5) * 50, vy: -10 - Math.random() * 40, life: 1.1, color: 'rgba(38,38,42,0.5)', size: 13 });
        }
        this.spawnSparks(x, y, 26, 0, Math.PI);
      },

      collidesWorld(x, y, r) {
        if (x < WORLD_X0 + r + 24 || x > WORLD_X1 - r - 24 || y < r + 24 || y > WORLD_H - r - 24) return true;
        if (x > WORLD_SIZE && x > shoreX(y) - r) return true;
        if ((x < 0 || x > WORLD_SIZE) && this.treeGrid) {
          const cx = Math.floor(x / 64), cy = Math.floor(y / 64);
          for (let i = cx - 1; i <= cx + 1; i++) for (let j = cy - 1; j <= cy + 1; j++) {
            const cell = this.treeGrid[i + ',' + j]; if (!cell) continue;
            for (let k = 0; k < cell.length; k++) { const t = cell[k]; if (Math.hypot(x - t.x, y - t.y) < r + t.r) return true; }
          }
        }
        for (let i = 0; i < this.buildings.length; i++) {
          const b = this.buildings[i];
          if (x + r > b.x && x - r < b.x + b.w && y + r > b.y && y - r < b.y + b.h) return true;
        }
        for (let i = 0; i < this.roadblocks.length; i++) {
          if (Math.hypot(x - this.roadblocks[i].x, y - this.roadblocks[i].y) < r + 24) return true;
        }
        for (let i = 0; i < this.props.length; i++) {
          const pr = this.props[i];
          if (pr.type === 'kiosk' && Math.hypot(x - pr.x, y - pr.y) < r + pr.r) return true;
        }
        return false;
      },

      update(dt) {
        if (Interior.on) { Interior.update(dt); return; }
        if (this.hitstop > 0) { this.hitstop -= dt; return; }
        this.tick += dt;
        const char = this.getChar();

        this.clock += dt;
        this.updateEnvironment(dt);
        this.saveTimer += dt;
        if (this.saveTimer > 12) { this.saveTimer = 0; this.saveGame(true); }

        if (this.player.attackCd > 0) this.player.attackCd -= dt;
        if (this.player.medCd > 0) this.player.medCd -= dt;
        else if (this.player.hp > 0 && this.player.hp < this.player.maxHp * 0.28 && this.player.inv.botiquin > 0) this.useMedkit();
        if (this.player.immunityTimer > 0) this.player.immunityTimer = Math.max(0, this.player.immunityTimer - dt);
        if (this.camera.shake > 0) this.camera.shake = Math.max(0, this.camera.shake - dt * 32);

        // Heat decay scaled by Paco's "Agenda" / Chulería
        if (this.player.calenton > 0) {
          const px = this.player.inVehicle ? this.player.inVehicle.x : this.player.x;
          const py = this.player.inVehicle ? this.player.inVehicle.y : this.player.y;
          const copNear = this.vehicles.some(v => v.isPoliceAI && Math.hypot(v.x - px, v.y - py) < (window.Dif ? Dif.copR() : 520));
          if (!copNear) {
            const decayMult = char.id === 'paco' ? 2.0 : (0.7 + char.stats.chuleria * 0.08);
            this.player.calenton = Math.max(0, this.player.calenton - dt * 0.085 * decayMult * (window.Dif ? Dif.decay() : 1));
          }
        }

        this.buildings.forEach(b => { if (b.cooldown > 0) b.cooldown = Math.max(0, b.cooldown - dt); });
        this.booths.forEach(b => { if (!b.ringing && b.respawn > 0) { b.respawn -= dt; if (b.respawn <= 0 && !this.player.activeMission) b.ringing = true; } });

        // Active Payphone Side-Mission
        if (this.player.activeMission) {
          const m = this.player.activeMission;
          m.timeLeft -= dt;
          const px = this.player.inVehicle ? this.player.inVehicle.x : this.player.x;
          const py = this.player.inVehicle ? this.player.inVehicle.y : this.player.y;
          if (m.type === 'hunt' ? m.kills >= m.need : Math.hypot(px - m.targetX, py - m.targetY) < 85) {
            this.player.pelas += m.reward;
            AudioEngine.playCash();
            this.addPopup(px, py - 24, `+${m.reward} PTA`, '#4ade80');
            showToast(`📞 ¡ENCARGO CUMPLIDO! +${m.reward} PTA`);
            this.addRespect(35);
            this.player.activeMission = null;
          } else if (m.timeLeft <= 0) {
            showToast('⌛ Se acabó el tiempo del encargo');
            this.player.activeMission = null;
          }
        }

        // Update Tactical Minigame (Hotwire, Hold-Up Intimidation, or Graffiti Turf Tag)
        this.updateMinigame(dt, char);

        if (this.player.inVehicle) {
          this.updatePlayerDriving(dt, char);
        } else {
          this.updatePlayerFoot(dt);
          AudioEngine.updateEngineRpm(false, 0);
        }

        // Predictive Look-Ahead Camera (shifts 90-120px ahead of velocity vector)
        const px = this.player.inVehicle ? this.player.inVehicle.x : this.player.x;
        const py = this.player.inVehicle ? this.player.inVehicle.y : this.player.y;
        const vx = this.player.inVehicle ? this.player.inVehicle.vx : this.player.vx * 0.25;
        const vy = this.player.inVehicle ? this.player.inVehicle.vy : this.player.vy * 0.25;
        const speed = Math.hypot(vx, vy);

        const lookAheadFactor = this.player.inVehicle ? 0.36 : 0.15;
        this.camera.x += (px + vx * lookAheadFactor - this.camera.x) * Math.min(1, dt * 6.5);
        this.camera.y += (py + vy * lookAheadFactor - this.camera.y) * Math.min(1, dt * 6.5);
        let targetZoom = this.player.inVehicle ? Math.max(0.84, 1.0 - speed / 2100) : (Vivo.sit ? 0.74 : 1.05);
        if (this.camDyn !== false) {   // camara dinamica: se abre en peleas/persecuciones para ver quien te ataca y da un pequeno acercamiento al robar coche o fichar
          this.camKick = (this.camKick || 0) * Math.max(0, 1 - dt * 2.4);
          targetZoom += (this.camKick || 0) - (this.busy || 0) * (this.player.inVehicle ? 0.05 : 0.13);
        }
        this.camera.zoom += (targetZoom - this.camera.zoom) * Math.min(1, dt * 4);

        this.mouse.worldX = (this.mouse.x - this.canvas.width / 2) / this.camera.zoom + this.camera.x;
        this.mouse.worldY = (this.mouse.y - this.canvas.height / 2) / this.camera.zoom + this.camera.y;

        this.updateProps(dt, px, py);
        this.updateVehicles(dt, px, py);
        this.updateFx(dt, px, py);
        this.updateGore(dt);
        this.updatePeds(dt, px, py);
        this.updateProjectiles(dt, px, py);

        // Update Smart Context Action Button on Android
        TouchInput.updateSmartButton(this.getProximityContext());

        this.particles.forEach(pt => { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt; if (pt.spark) { pt.vx *= 0.95; pt.vy *= 0.95; } });
        this.particles = this.particles.filter(pt => pt.life > 0);
        if (this.particles.length > 200) this.particles.splice(0, this.particles.length - 200);   // tope: tantas chispas/sangre a la vez solo tapan el juego
        { // "ocupado": 0 en calma, 1 en pelea/persecucion/mucho efecto -> se atenuan rotulos y avisos secundarios
          const pl = this.player, hot = (pl.calenton >= 2 ? 1 : 0) || ((pl.attackCd || 0) > 0 ? 1 : 0) || (this.particles.length > 60 ? 1 : 0) || (this.popups.length > 3 ? 1 : 0);
          this.busy = (this.busy || 0) + (hot - (this.busy || 0)) * Math.min(1, dt * (hot ? 5 : 1.2));
        }
        this.popups.forEach(pp => { pp.y -= 28 * dt; pp.life -= dt; });
        this.popups = this.popups.filter(pp => pp.life > 0);
        this.skidMarks.forEach(s => s.life -= dt);
        this.skidMarks = this.skidMarks.filter(s => s.life > 0);
        this.neighborBarricades.forEach(nb => nb.life -= dt);
        this.neighborBarricades = this.neighborBarricades.filter(nb => nb.life > 0);
        this.roadblocks = this.roadblocks.filter(rb => rb.hp > 0);
        if (this.player.calenton < 1 && this.roadblocks.length) this.roadblocks = [];

        const anySiren = this.vehicles.some(v => v.sirenOn && Math.hypot(v.x - px, v.y - py) < 820);
        AudioEngine.updateSiren(anySiren);

        V5.update(dt);
        if (this.player.hp <= 0) { vibe([120, 60, 120]); this.handleBusted(); }
        this.updateHud();
      },

      updateMinigame(dt, char) {
        const mg = this.player.minigame;
        const hud = document.getElementById('minigameHud');
        if (!mg || this.player.inVehicle) {
          hud.style.display = 'none';
          this.player.minigame = null;
          return;
        }

        const holding = !!(this.keys['KeyE'] || TouchInput.buttons.smartHold);
        hud.style.display = 'block';

        if (mg.type === 'hotwire') {
          const v = mg.target;
          if (!v || Math.hypot(this.player.x - v.x, this.player.y - v.y) > 72) {
            this.player.minigame = null;
            hud.style.display = 'none';
            return;
          }
          document.getElementById('mgTitle').textContent = `🔌 PUENTEANDO ${VEHICLES[v.specKey].name.toUpperCase()}...`;
          document.getElementById('mgSub').textContent = `Maña (${char.stats.mana}/10) · Mantén pulsado [E / PUENTEAR]`;
          if (holding) {
            const speed = 0.42 + char.stats.mana * 0.11;
            mg.progress += speed * dt;
            if (mg.progress >= 1) {
              this.enterVehicleSuccess(v);
              hud.style.display = 'none';
            }
          } else {
            mg.progress -= 0.35 * dt;
            if (mg.progress <= 0) {
              this.player.minigame = null;
              hud.style.display = 'none';
            }
          }
        } else if (mg.type === 'holdup') {
          const b = mg.target;
          if (!b || Math.hypot(this.player.x - b.doorX, this.player.y - b.doorY) > 72) {
            this.player.minigame = null;
            hud.style.display = 'none';
            showToast('Atraco cancelado');
            return;
          }
          document.getElementById('mgTitle').textContent = `💰 INTIMIDANDO EN ${b.name}...`;
          document.getElementById('mgSub').textContent = `Chulería (${char.stats.chuleria}/10) · Mantén [E / ATRACAR] para llenar la bolsa`;
          if (holding) {
            const baseDur = b.type === 'bank' ? 4.8 : 2.6;
            const chuleriaMult = 0.75 + char.stats.chuleria * 0.08;
            mg.progress += (dt * chuleriaMult) / baseDur;
            if (mg.progress >= 1) {
              this.completeRobbery(b);
              hud.style.display = 'none';
            }
          } else {
            mg.progress = Math.max(0, mg.progress - 0.18 * dt);
          }
        } else if (mg.type === 'tag') {
          const tc = mg.target;
          if (!tc || Math.hypot(this.player.x - tc.x, this.player.y - tc.y) > 78) {
            this.player.minigame = null;
            hud.style.display = 'none';
            return;
          }
          document.getElementById('mgTitle').textContent = `🎨 PINTANDO GRAFFITI B'84 EN ${tc.name}...`;
          document.getElementById('mgSub').textContent = 'Mantén pulsado para conquistar este bloque de Bellvitge';
          if (holding) {
            mg.progress += 0.55 * dt;
            if (mg.progress >= 1) {
              tc.conquered = true;
              this.player.minigame = null;
              hud.style.display = 'none';
              this.player.pelas += 500;
              this.addRespect(60);
              AudioEngine.playCash();
              this.addPopup(tc.x, tc.y - 25, '¡TERRITORIO CONQUISTADO! +500 PTA', '#4ade80');
              showToast(`🏴 ¡${tc.name} ahora es territorio de tu banda!`);
            }
          } else {
            mg.progress = Math.max(0, mg.progress - 0.25 * dt);
          }
        }

        const fillEl = document.getElementById('mgFill');
        if (fillEl && this.player.minigame) {
          fillEl.style.width = `${Math.min(100, Math.max(0, this.player.minigame.progress * 100))}%`;
        }
      },

      updateProps(dt, px, py) {
        this.props.forEach(pr => {
          if (pr.type === 'kiosk') return;
          if (pr.vx || pr.vy) {
            pr.x += pr.vx * dt;
            pr.y += pr.vy * dt;
            pr.vx *= Math.pow(0.1, dt);
            pr.vy *= Math.pow(0.1, dt);
          }
          if (Math.hypot(px - pr.x, py - pr.y) < pr.r + 18) {
            const ang = Math.atan2(pr.y - py, pr.x - px);
            const force = this.player.inVehicle ? 280 : 95;
            pr.vx = Math.cos(ang) * force;
            pr.vy = Math.sin(ang) * force;
          }
        });
      },

      updatePlayerFoot(dt) {
        let dx = TouchInput.dx;
        let dy = TouchInput.dy;

        if (this.keys['KeyW'] || this.keys['ArrowUp']) dy -= 1;
        if (this.keys['KeyS'] || this.keys['ArrowDown']) dy += 1;
        if (this.keys['KeyA'] || this.keys['ArrowLeft']) dx -= 1;
        if (this.keys['KeyD'] || this.keys['ArrowRight']) dx += 1;

        const rawMag = Math.hypot(dx, dy);
        const walkMaxSpeed = 120;

        if (rawMag > 0.08) {
          const clampedMag = Math.min(1, rawMag);
          const normX = (dx / rawMag) * clampedMag;
          const normY = (dy / rawMag) * clampedMag;
          const targetVx = normX * walkMaxSpeed;
          const targetVy = normY * walkMaxSpeed;

          this.player.vx += (targetVx - this.player.vx) * Math.min(1, dt * 14);
          this.player.vy += (targetVy - this.player.vy) * Math.min(1, dt * 14);
          this.player.isMoving = true;
          this.player.walkPhase += dt * (6.5 * clampedMag + 2.0);
          this.player.angle = Math.atan2(normY, normX);
        } else {
          this.player.vx *= Math.pow(0.001, dt);
          this.player.vy *= Math.pow(0.001, dt);
          if (Math.hypot(this.player.vx, this.player.vy) < 4) {
            this.player.vx = 0;
            this.player.vy = 0;
            this.player.isMoving = false;
            this.player.walkPhase = 0;
          }
          if (this.mouse.active) {
            this.player.angle = Math.atan2(this.mouse.worldY - this.player.y, this.mouse.worldX - this.player.x);
          }
        }

        const nx = this.player.x + this.player.vx * dt;
        const ny = this.player.y + this.player.vy * dt;
        if (!this.collidesWorld(nx, this.player.y, 12) && !(window.Zonas && Zonas.block(this.player.x, this.player.y, nx, this.player.y, 12))) this.player.x = nx;
        else this.player.vx = 0;
        if (!this.collidesWorld(this.player.x, ny, 12) && !(window.Zonas && Zonas.block(this.player.x, this.player.y, this.player.x, ny, 12))) this.player.y = ny;
        else this.player.vy = 0;
      },

      updatePlayerDriving(dt, char) {
        const v = this.player.inVehicle;
        const spec = VEHICLES[v.specKey];
        const drifting = (!!this.keys['Space'] || TouchInput.buttons.drift) && !spec.isPolice;

        const volanteFactor = 0.85 + char.stats.volante * 0.035;
        const speed = Math.hypot(v.vx, v.vy);
        const topSpeed = spec.maxSpeed * volanteFactor * this.terrainMul(v.x, v.y);
        const speedRatio = Math.min(1, speed / topSpeed);

        let steerInput = TouchInput.dx;
        if (this.keys['KeyD'] || this.keys['ArrowRight']) steerInput += 1;
        if (this.keys['KeyA'] || this.keys['ArrowLeft']) steerInput -= 1;
        steerInput = Math.max(-1, Math.min(1, steerInput));

        const targetSteerVis = steerInput * 0.42;
        this.player.steerVisual += (targetSteerVis - this.player.steerVisual) * Math.min(1, dt * 14);

        if (speed > 10) {
          const fwdSign = (v.vx * Math.cos(v.angle) + v.vy * Math.sin(v.angle)) >= -5 ? 1 : -1;
          const speedSensitivity = 1.0 - speedRatio * 0.34;
          const lowSpeedRamp = Math.min(1, speed / 65);
          const turnMult = drifting ? 1.32 : 1.0;
          v.angle += steerInput * spec.turn * speedSensitivity * lowSpeedRamp * turnMult * fwdSign * dt;
        }

        let thrust = 0;
        if (this.keys['KeyW'] || this.keys['ArrowUp'] || TouchInput.buttons.gas) thrust += spec.accel * volanteFactor;
        if (this.keys['KeyS'] || this.keys['ArrowDown'] || TouchInput.buttons.brake) thrust -= spec.accel * 0.65;
        if (v.fuel !== undefined && v.fuel <= 0) thrust = Math.min(0, thrust);

        v.vx += Math.cos(v.angle) * thrust * dt;
        v.vy += Math.sin(v.angle) * thrust * dt;

        const fx = Math.cos(v.angle), fy = Math.sin(v.angle);
        const rx = -fy, ry = fx;
        const fwdSpeed = v.vx * fx + v.vy * fy;
        const latSpeed = v.vx * rx + v.vy * ry;

        const baseGrip = drifting ? spec.driftGrip : spec.grip;
        const grip = baseGrip + (1 - baseGrip) * 0.35 * this.rainAmt;
        const newLat = latSpeed * Math.pow(grip, dt * 60);
        const drag = thrust === 0 ? Math.pow(0.955, dt * 60) : Math.pow(0.982, dt * 60);

        v.vx = (fx * fwdSpeed + rx * newLat) * drag;
        v.vy = (fy * fwdSpeed + ry * newLat) * drag;

        const curSpeed = Math.hypot(v.vx, v.vy);
        if (curSpeed > topSpeed) {
          v.vx = (v.vx / curSpeed) * topSpeed;
          v.vy = (v.vy / curSpeed) * topSpeed;
        }

        AudioEngine.updateEngineRpm(true, Math.min(1, curSpeed / topSpeed));

        // Persistent black tire skid marks when handbrake drifting
        if ((drifting && curSpeed > 90) || Math.abs(latSpeed) > 82) {
          this.skidMarks.push({ x: v.x - fx * 15, y: v.y - fy * 15, life: 12.0 });
          if (Math.random() < 0.45) this.spawnSmoke(v.x - fx * 17, v.y - fy * 17);
          if (Math.random() < 0.14) AudioEngine.playScreech();
        }
        this.updateDrift(dt, curSpeed, latSpeed, drifting, v);

        const radius = spec.w * 0.4;
        const nx = v.x + v.vx * dt;
        const ny = v.y + v.vy * dt;

        if (!this.collidesWorld(nx, v.y, radius) && !(window.Zonas && v === this.player.inVehicle && Zonas.block(v.x, v.y, nx, v.y, radius))) v.x = nx;
        else { v.vx *= -0.4; v.hp -= curSpeed * 0.03; this.onCrash(curSpeed); }

        if (!this.collidesWorld(v.x, ny, radius) && !(window.Zonas && v === this.player.inVehicle && Zonas.block(v.x, v.y, v.x, ny, radius))) v.y = ny;
        else { v.vy *= -0.4; v.hp -= curSpeed * 0.03; this.onCrash(curSpeed); }

        this.player.x = v.x;
        this.player.y = v.y;

        if (v.hp <= 0) {
          this.spawnExplosion(v.x, v.y);
          this.player.inVehicle = null;
          TouchInput.syncContextMode(false);
          this.player.hp -= 25;
          this.vehicles = this.vehicles.filter(item => item !== v);
          AudioEngine.stopRadio();
          showToast('💥 ¡El coche ha reventado! Sales saltando');
        }
      },

      updateVehicles(dt, px, py) {
        const zone = this.getDistrictAt(px, py);
        for (let i = 0; i < this.vehicles.length; i++) {
          const v = this.vehicles[i];

          // Emit grey smoke below 35% HP and fire below 15% HP
          const hpRatio = v.hp / v.maxHp;
          if (hpRatio < 0.35 && Math.random() < 0.32) {
            this.spawnSmoke(v.x + Math.cos(v.angle) * 14, v.y + Math.sin(v.angle) * 14, 'rgba(90, 90, 95, 0.55)', 9);
          }
          if (hpRatio < 0.15 && Math.random() < 0.4) {
            this.spawnSmoke(v.x + Math.cos(v.angle) * 14, v.y + Math.sin(v.angle) * 14, 'rgba(249, 115, 22, 0.75)', 10);
          }

          if (v === this.player.inVehicle) continue;

          if (v.isPoliceAI) {
            if (this.player.calenton < 1) {
              // fin de la persecución: la patrulla vuelve a circular con normalidad
              v.sirenOn = false; v.isPoliceAI = false; v.isCivilTraffic = true; v.isPatrol = true; v.despawnFar = true;
              v.curAiSpeed = 0; v.turnCd = 0; v.honkCd = 0; v.panicTimer = 0; v.deployedOfficer = false;
              continue;
            }
            v.sirenOn = true;
            const spec = VEHICLES[v.specKey];
            const toP = Math.hypot(px - v.x, py - v.y);
            if (v.hitCd > 0) v.hitCd -= 0;
            if (v.backoff > 0) v.backoff -= dt;

            // pierde el rastro
            if (toP > (window.Dif ? Dif.lostD() : 800) || px < -80) { v.lostT = (v.lostT || 0) + dt; if (v.lostT > (window.Dif ? Dif.lostT() : 8)) { v.gone = true; continue; } } else v.lostT = 0;

            if (zone.id === 'friendly' && Math.random() < dt * 0.35 && toP < 460) {
              this.neighborBarricades.push({ x: v.x + Math.cos(v.angle) * 60, y: v.y + Math.sin(v.angle) * 60, life: 9.0 });
            }
            const hitBarricade = this.neighborBarricades.some(nb => Math.hypot(nb.x - v.x, nb.y - v.y) < 30);
            const slowMult = hitBarricade ? 0.35 : 1.0;

            // si el sospechoso va a pie, aparcan y bajan los agentes
            if (!this.player.inVehicle && toP < 190) {
              if (!v.deployedOfficer) {
                v.deployedOfficer = true;
                for (let k = 0; k < 2; k++) this.peds.push({
                  id: 'cop_ped_' + Date.now() + k, role: 'police', charRole: 'police',
                  x: v.x + Math.cos(v.angle + (k ? -1 : 1) * Math.PI / 2) * 28, y: v.y + Math.sin(v.angle + (k ? -1 : 1) * Math.PI / 2) * 28,
                  angle: Math.atan2(py - v.y, px - v.x), walkPhase: 0, hp: 80, maxHp: 80, free: true,
                  moveTimer: 0, shootCd: 0.8 + k * 0.4, strafeDir: k ? -1 : 1, aiState: 'combat'
                });
              }
              v.curAiSpeed = (v.curAiSpeed || 0) * Math.max(0, 1 - dt * 5);
              continue;
            }

            const tx = px + (this.player.inVehicle ? this.player.inVehicle.vx * 0.35 : 0), ty = py + (this.player.inVehicle ? this.player.inVehicle.vy * 0.35 : 0);
            const desiredAngle = Math.atan2(ty - v.y, tx - v.x);
            let steerAdjust = 0;
            const lookAhead = 62;
            const probe = (da, dist) => this.collidesWorld(v.x + Math.cos(v.angle + da) * dist, v.y + Math.sin(v.angle + da) * dist, 16);
            const leftBlocked = probe(-0.55, lookAhead), rightBlocked = probe(0.55, lookAhead), centerBlocked = probe(0, lookAhead * 0.85);
            if (centerBlocked || leftBlocked || rightBlocked) {
              if (leftBlocked && !rightBlocked) steerAdjust = 1.2;
              else if (rightBlocked && !leftBlocked) steerAdjust = -1.2;
              else steerAdjust = (v.unstuckDir || 1) * 1.5;
            }
            // evita a otros coches (no se empotra en el tráfico ni en sus compañeros)
            let carAhead = false;
            const fxp = Math.cos(v.angle), fyp = Math.sin(v.angle);
            for (let j = 0; j < this.vehicles.length; j++) {
              if (j === i) continue;
              const o = this.vehicles[j];
              if (o === this.player.inVehicle) continue;
              const dx = o.x - v.x, dy = o.y - v.y, dd = Math.hypot(dx, dy);
              if (dd > 70 || dd < 1) continue;
              const fwd = (dx * fxp + dy * fyp) / dd, lat = -dx * fyp + dy * fxp;
              if (fwd > 0.55 && Math.abs(lat) < 34) { carAhead = true; steerAdjust += (lat > 0 ? -1 : 1) * 0.9; }
              if (dd < 46) { v.x -= dx / dd * 45 * dt; v.y -= dy / dd * 45 * dt; }
            }

            const targetAngle = desiredAngle + steerAdjust;
            let angleDiff = targetAngle - v.angle;
            while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
            while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
            const turnRate = 2.6 * Math.min(1, 0.35 + Math.abs(v.curAiSpeed || 0) / 120);
            v.angle += Math.max(-turnRate * dt, Math.min(turnRate * dt, angleDiff));

            const lvl = Math.min(5, Math.ceil(this.player.calenton));
            let target = Math.min(spec.maxSpeed * 0.85, 140 + lvl * 20) * slowMult * (window.Dif ? Dif.copSpeed() : 1);
            if (Math.abs(angleDiff) > 0.8) target *= 0.55;
            if (centerBlocked) target *= 0.45;
            if (carAhead) target *= 0.35;
            if (toP < 70) target *= 0.5;
            if (v.backoff > 0) target = -70;
            v.curAiSpeed = (v.curAiSpeed || 0) + (target - (v.curAiSpeed || 0)) * Math.min(1, dt * 2.4);

            const nx = v.x + Math.cos(v.angle) * v.curAiSpeed * dt;
            const ny = v.y + Math.sin(v.angle) * v.curAiSpeed * dt;
            let moved = false;
            if (!this.collidesWorld(nx, v.y, 17)) { v.x = nx; moved = true; }
            if (!this.collidesWorld(v.x, ny, 17)) { v.y = ny; moved = true; }

            if (!moved) {
              v.stuckTimer = (v.stuckTimer || 0) + dt;
              v.totalStuck = (v.totalStuck || 0) + dt;
              if (v.stuckTimer > 0.5) { v.unstuckDir = -(v.unstuckDir || 1); v.backoff = 0.6; v.angle += v.unstuckDir * 0.9; v.stuckTimer = 0; }
              if (v.totalStuck > 3.5) {
                const sp = this.roadSpawnPoint(px, py, 480, 700);
                if (sp) { v.x = sp.x; v.y = sp.y; v.angle = sp.angle; v.curAiSpeed = 0; }
                v.totalStuck = 0;
              }
            } else { v.stuckTimer = 0; v.totalStuck = Math.max(0, (v.totalStuck || 0) - dt); }

            if (v.hp < v.maxHp * 0.35 && !v.deployedOfficer && toP < 280) {
              v.deployedOfficer = true;
              this.peds.push({
                id: 'cop_ped_' + Date.now(), role: 'police', charRole: 'police', free: true,
                x: v.x + Math.cos(v.angle + Math.PI / 2) * 26, y: v.y + Math.sin(v.angle + Math.PI / 2) * 26,
                angle: desiredAngle, walkPhase: 0, hp: 80, maxHp: 80,
                moveTimer: 0, shootCd: 0.6, strafeDir: 1, aiState: 'combat'
              });
            }
          } else if (v.isCivilTraffic) {
            if (v.turnCd > 0) v.turnCd -= dt;
            if (v.honkCd > 0) v.honkCd -= dt;
            if (v.panicTimer > 0) v.panicTimer -= dt;

            const fwdX = Math.cos(v.angle);
            const fwdY = Math.sin(v.angle);
            let blockedAhead = false;

            const dPlayer = Math.hypot(px - v.x, py - v.y);
            if (dPlayer < 105) {
              const dot = ((px - v.x) / Math.max(1, dPlayer)) * fwdX + ((py - v.y) / Math.max(1, dPlayer)) * fwdY;
              if (dot > 0.72) blockedAhead = true;
            }

            if (!blockedAhead) {
              for (let j = 0; j < this.vehicles.length; j++) {
                if (i === j) continue;
                const other = this.vehicles[j];
                const dOther = Math.hypot(other.x - v.x, other.y - v.y);
                if (dOther < 95) {
                  const dot = ((other.x - v.x) / Math.max(1, dOther)) * fwdX + ((other.y - v.y) / Math.max(1, dOther)) * fwdY;
                  if (dot > 0.78 && Math.abs(-(other.x - v.x) * fwdY + (other.y - v.y) * fwdX) < 30) { blockedAhead = true; break; }
                }
              }
            }

            if (!blockedAhead) {
              for (let k = 0; k < this.peds.length; k++) {
                const ped = this.peds[k];
                const dPed = Math.hypot(ped.x - v.x, ped.y - v.y);
                if (dPed < 72) {
                  const dot = ((ped.x - v.x) / Math.max(1, dPed)) * fwdX + ((ped.y - v.y) / Math.max(1, dPed)) * fwdY;
                  if (dot > 0.75) { blockedAhead = true; break; }
                }
              }
            }

            const lightStop = !blockedAhead && this.lightBlocks(v);
            if (lightStop) blockedAhead = true;
            if (blockedAhead && !lightStop && dPlayer > 110) v.blockT = (v.blockT || 0) + dt; else v.blockT = 0;
            if (v.blockT > 6 && v.turnCd <= 0) { const na = this.civilReroute(v); if (na !== null) v.angle = na; v.turnCd = 2; v.blockT = 0; }
            this.laneAssist(v, dt);
            if (blockedAhead && v.honkCd <= 0 && dPlayer < 340) {
              v.honkCd = 4.5;
              AudioEngine.playOneShot(390, 'sawtooth', 0.14, 0.035);
            }

            const baseCruise = v.panicTimer > 0 ? 185 : 92;
            const targetSpd = blockedAhead ? 0 : baseCruise;
            v.curAiSpeed = (v.curAiSpeed || 0) + (targetSpd - (v.curAiSpeed || 0)) * Math.min(1, dt * 6);

            const nx = v.x + fwdX * v.curAiSpeed * dt;
            const ny = v.y + fwdY * v.curAiSpeed * dt;

            const offRoad = !this.onRoadXY(v.x, v.y);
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
            }
          }

          if (v.hitCd > 0) v.hitCd -= dt;
          if (this.player.inVehicle) {
            const pv = this.player.inVehicle;
            if (Math.hypot(pv.x - v.x, pv.y - v.y) < 38) {
              const pushAng = Math.atan2(v.y - pv.y, v.x - pv.x);
              const isAvia = pv.specKey === 'avia';
              const nx2 = v.x + Math.cos(pushAng) * (isAvia ? 24 : 9), ny2 = v.y + Math.sin(pushAng) * (isAvia ? 24 : 9);
              if (!this.collidesWorld(nx2, ny2, 16)) { v.x = nx2; v.y = ny2; }
              if ((v.hitCd || 0) <= 0) {
                const rel = Math.min(1.6, 0.4 + Math.hypot(pv.vx, pv.vy) / 220);
                v.hp -= (isAvia ? 32 : 10) * rel;
                if (v.isPoliceAI) { v.hitCd = 0.9; v.backoff = 0.8; pv.hp -= 2.5 * rel * (window.Dif ? Dif.dmg() : 1); }
                else { v.hitCd = 0.45; pv.hp -= (isAvia ? 2 : 6) * rel; }
                this.spawnSparks((pv.x + v.x) / 2, (pv.y + v.y) / 2, 4, pushAng, 1.2);
                AudioEngine.playMelee();
              }
            }
          }
        }

        this.vehicles = this.vehicles.filter(v => {
          if (v.gone) return false;
          if (v.hp <= 0 && ((v.isGolpe && Golpe.ph > 0) || v.noBoom)) { v.hp = 1; return true; }
          if (v.hp <= 0) { this.spawnExplosion(v.x, v.y); return false; }
          return true;
        });
      },

      updatePeds(dt, px, py) {
        let disguisedInRival = false;
        if (this.player.inVehicle) {
          const spec = VEHICLES[this.player.inVehicle.specKey];
          if (spec.isCivilian || this.player.inVehicle.repainted) disguisedInRival = true;
        }

        const pvv = this.player.inVehicle;
        const pSpd = pvv ? Math.hypot(pvv.vx, pvv.vy) : 0;
        this.peds.forEach(p => {
          if (p.shootCd > 0) p.shootCd -= dt;
          if (p.hitCd > 0) p.hitCd -= dt;
          if (p.abuela && !p.bag) { p.bagT = (p.bagT || 0) + dt; if (p.bagT > 150) { p.bag = true; p.bagT = 0; } }
          if (p.stateTimer > 0) {
            p.stateTimer -= dt;
            if (p.stateTimer <= 0 && p.aiState === 'flee') { p.aiState = 'patrol'; p.nav = null; }
          }

          // Atropello (afecta a cualquiera que esté en medio)
          if (pvv && p.role !== 'bodyguard' && p.role !== 'friendly' && pSpd > 110 && (p.hitCd || 0) <= 0 && Math.hypot(px - p.x, py - p.y) < 24) {
            p.hitCd = 0.5;
            p.killedBy = 'car'; p.hitAng = Math.atan2(pvv.vy, pvv.vx);
            if (p.role === 'rival_lt') { p.hp -= 70; this.spawnGore(p.x, p.y, 1.0, p.hitAng, 'car'); }
            else { p.hp = 0; }
            pvv.bloody = 7; this.onRunOver(p, pvv);
            this.camera.shake = Math.max(this.camera.shake, 5);
            if (p.role === 'civil') this.addCalenton(1);
            if (p.role === 'police') this.addCalenton(2);
            return;
          }
          // Los peatones se apartan de un coche que viene lanzado
          if (pvv && p.role === 'civil' && pSpd > 130 && p.aiState !== 'flee') {
            const dx = p.x - px, dy = p.y - py, dd = Math.hypot(dx, dy);
            if (dd < 120 && (dx * pvv.vx + dy * pvv.vy) / (dd * pSpd + 1) > 0.5) {
              p.aiState = 'flee'; p.stateTimer = 2;
              const side = (-pvv.vy * dx + pvv.vx * dy) > 0 ? 1 : -1;
              p.angle = Math.atan2(pvv.vy, pvv.vx) + side * Math.PI / 2;
            }
          }

          if (p.role === 'bodyguard') {
            const dPlayer = Math.hypot(px - p.x, py - p.y);
            if (dPlayer > 56) {
              p.angle = Math.atan2(py - p.y, px - p.x);
              p.x += Math.cos(p.angle) * 135 * dt;
              p.y += Math.sin(p.angle) * 135 * dt;
              p.walkPhase = (p.walkPhase || 0) + dt * 7;
            }
            const target = this.peds.find(o => Banda.threat(o) && Math.hypot(o.x - p.x, o.y - p.y) < 310);
            if (target && p.shootCd <= 0) {
              p.shootCd = 0.85;
              const ang = Math.atan2(target.y - p.y, target.x - p.x);
              this.bullets.push({
                x: p.x, y: p.y, vx: Math.cos(ang) * 520, vy: Math.sin(ang) * 520,
                life: 0.5, fromPlayer: true, damage: 22
              });
            }
            return;
          }

          if (p.role === 'rival' || p.role === 'rival_lt' || p.role === 'police') {
            // Check if this rival belongs to an already conquered corner
            const cornerOwned = p.cornerId && this.turfCorners.find(tc => tc.id === p.cornerId && tc.conquered);
            if (cornerOwned) return;

            const dist = Math.hypot(px - p.x, py - p.y);
            const aggroRange = p.role === 'police' ? 380 : 320;
            const hostile = p.role === 'police' ? (this.player.calenton >= 1) : ((!disguisedInRival || p.role === 'rival_lt') && Ritmo.rival(p));

            if (dist < aggroRange && hostile) {
              const ang = Math.atan2(py - p.y, px - p.x);
              p.angle = ang;
              p.walkPhase = (p.walkPhase || 0) + dt * 7;

              const strafeAng = ang + (Math.PI / 2) * (p.strafeDir || 1);
              let moveX = Math.cos(strafeAng) * 52;
              let moveY = Math.sin(strafeAng) * 52;

              if (dist > 195) { moveX += Math.cos(ang) * 95; moveY += Math.sin(ang) * 95; }
              else if (dist < 115) { moveX -= Math.cos(ang) * 75; moveY -= Math.sin(ang) * 75; }

              const nx = p.x + moveX * dt;
              const ny = p.y + moveY * dt;
              if (!this.collidesWorld(nx, p.y, 10)) p.x = nx;
              else p.strafeDir = -(p.strafeDir || 1);
              if (!this.collidesWorld(p.x, ny, 10)) p.y = ny;

              if (p.shootCd <= 0) {
                p.shootCd = p.role === 'police' ? 1.05 : 1.25;
                this.bullets.push({
                  x: p.x, y: p.y, vx: Math.cos(ang) * 430, vy: Math.sin(ang) * 430,
                  life: 0.65, fromPlayer: false, damage: p.role === 'rival_lt' ? 16 : 12 * (p.role === 'police' && window.Dif ? Dif.dmg() : 1)
                });
              }
              return;
            }
          }

          if (p.aiState === 'snitch' && p.targetBooth) {
            const ang = Math.atan2(p.targetBooth.y - p.y, p.targetBooth.x - p.x);
            p.angle = ang;
            p.walkPhase = (p.walkPhase || 0) + dt * 9;
            const nx = p.x + Math.cos(ang) * 105 * dt;
            const ny = p.y + Math.sin(ang) * 105 * dt;
            if (!this.collidesWorld(nx, p.y, 10)) p.x = nx;
            if (!this.collidesWorld(p.x, ny, 10)) p.y = ny;

            if (Math.hypot(p.x - p.targetBooth.x, p.y - p.targetBooth.y) < 34) {
              p.aiState = 'flee';
              p.stateTimer = 4;
              this.addCalenton(1);
              showToast('☎️ ¡Un vecino ha dado el chivatazo por cabina!');
            }
            return;
          }

          if (p.aiState === 'flee') {
            p.walkPhase = (p.walkPhase || 0) + dt * 9.5;
            const nx = p.x + Math.cos(p.angle) * 110 * dt;
            const ny = p.y + Math.sin(p.angle) * 110 * dt;
            if (!this.collidesWorld(nx, ny, 10)) { p.x = nx; p.y = ny; }
            else p.angle += Math.PI * 0.6;
            return;
          }

          if (p.role === 'rival_lt') { p.angle = Math.atan2(py - p.y, px - p.x); return; }
          if (!p.free) { this.walkSidewalk(p, dt); return; }
          p.walkPhase = (p.walkPhase || 0) + dt * 4.5;
          p.moveTimer -= dt;
          if (p.moveTimer <= 0) {
            p.moveTimer = 2.4 + Math.random() * 3.0;
            const dirs = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
            p.angle = dirs[Math.floor(Math.random() * dirs.length)];
          }
          const nx = p.x + Math.cos(p.angle) * 38 * dt;
          const ny = p.y + Math.sin(p.angle) * 38 * dt;
          if (!this.collidesWorld(nx, ny, 10)) { p.x = nx; p.y = ny; }
          else { p.angle += Math.PI / 2; p.moveTimer = 2.0; }

        });

        this.peds = this.peds.filter(p => {
          if (p.hp <= 0) {
            this.stat('bajas');
            this.spawnGore(p.x, p.y, p.role === 'rival_lt' ? 1.2 : 1, p.hitAng !== undefined ? p.hitAng : Math.random() * 6.28, p.killedBy || 'hit', p);
            if (p.role === 'police') { this.addCalenton(1); }
            if (p.role === 'rival_lt') {
              this.player.pelas += 350;
              this.addRespect(40);
              this.countHuntKill();
              this.hitstop = 0.12;
              this.addPopup(p.x, p.y - 22, '¡TENIENTE CAÍDO! +350 PTA', '#fde047');
              showToast('🏴 ¡Teniente abatido! Acércate a la esquina y píntala [E]');
              AudioEngine.playCash();
            } else if (p.role === 'rival') {
              this.player.pelas += 100;
              this.addRespect(8);
              this.countHuntKill();
              this.addPopup(p.x, p.y - 18, '+100 PTA', '#4ade80');
              AudioEngine.playCash();
            }
            return false;
          }
          return true;
        });
      },

      updateProjectiles(dt, px, py) {
        this.bullets.forEach(b => {
          b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
          if (this.collidesWorld(b.x, b.y, 3)) { b.life = 0; this.spawnSparks(b.x, b.y, 5, Math.atan2(-b.vy, -b.vx), 0.9); return; }
          if (b.fromPlayer) {
            this.peds.forEach(p => {
              if (p.role === 'friendly' || p.role === 'bodyguard') return;
              if (Math.hypot(p.x - b.x, p.y - b.y) < 16) { p.hp -= b.damage; p.hitAng = Math.atan2(b.vy, b.vx); p.killedBy = 'shot'; b.life = 0; this.spawnBlood(p.x, p.y); if (p.role === 'police') this.copHit(); }
            });
            this.vehicles.forEach(v => {
              if (v === this.player.inVehicle) return;
              if (Math.hypot(v.x - b.x, v.y - b.y) < 24) { v.hp -= b.damage * 0.65; b.life = 0; this.spawnSmoke(b.x, b.y, '#fbbf24', 6); }
            });
          } else {
            if (Math.hypot(px - b.x, py - b.y) < 18) {
              b.life = 0;
              if (this.player.inVehicle) { this.player.inVehicle.hp -= b.damage * 0.5; this.damageFlash = 0.2; }
              else {
                if (this.player.armor > 0) this.player.armor = Math.max(0, this.player.armor - b.damage);
                else this.player.hp -= b.damage;
                this.spawnBlood(px, py);
                this.damageFlash = 0.45;
                vibe(35);
              }
            }
          }
        });
        this.bullets = this.bullets.filter(b => b.life > 0);

        this.molotovs.forEach(m => {
          m.x += m.vx * dt; m.y += m.vy * dt; m.life -= dt;
          if (m.life <= 0 || this.collidesWorld(m.x, m.y, 6)) {
            m.life = 0;
            AudioEngine.playExplosion();
            this.fireZones.push({ x: m.x, y: m.y, life: 6.5 });
            this.addCalenton(1);
          }
        });
        this.molotovs = this.molotovs.filter(m => m.life > 0);

        this.fireZones.forEach(fz => {
          fz.life -= dt;
          if (Math.random() < 0.45) this.spawnSmoke(fz.x + (Math.random() - 0.5) * 40, fz.y + (Math.random() - 0.5) * 40, '#f97316', 10);
          this.peds.forEach(p => { if (Math.hypot(p.x - fz.x, p.y - fz.y) < 42) { p.hp -= 45 * dt; p.killedBy = 'fire'; } });
          this.vehicles.forEach(v => { if (Math.hypot(v.x - fz.x, v.y - fz.y) < 46) v.hp -= 35 * dt; });
        });
        this.fireZones = this.fireZones.filter(fz => fz.life > 0);
      },

      handleBusted() {
        V5.onBusted();
        const fine = Math.min(this.player.pelas, 300);
        this.player.pelas -= fine;
        this.player.hp = this.player.maxHp;
        this.player.calenton = 0;
        this.player.inVehicle = null;
        this.player.minigame = null;
        TouchInput.syncContextMode(false);
        this.player.x = 470;
        this.player.y = 545;
        this.vehicles = this.vehicles.filter(v => !v.isPoliceAI);
        this.roadblocks = [];
        AudioEngine.stopRadio();
        AudioEngine.updateSiren(false);
        showToast(`🚓 ¡AL CALABOZO! Pagas ${fine} PTA de fianza`);
      },

      updateHud() {
        const char = this.getChar();
        document.getElementById('hudCharName').textContent = char.name;

        const portraitUrl = getSavedPortrait(char.id);
        const pImg = document.getElementById('hudPortraitImg');
        const pFb = document.getElementById('hudPortraitFallback');
        if (this._hudPortrait !== portraitUrl) {
          this._hudPortrait = portraitUrl;
          if (portraitUrl) { pImg.src = portraitUrl; pImg.style.display = 'block'; pFb.style.display = 'none'; }
          else { pImg.style.display = 'none'; pFb.style.display = 'inline'; }
        }

        document.getElementById('hudHpVal').textContent = `${Math.max(0, Math.round(this.player.hp))}`;
        document.getElementById('hudHpBar').style.width = `${Math.max(0, (this.player.hp / this.player.maxHp) * 100)}%`;
        document.getElementById('hudArmorVal').textContent = `${Math.round(this.player.armor)}`;
        document.getElementById('hudArmorBar').style.width = `${Math.min(100, this.player.armor)}%`;
        document.getElementById('hudPelas').textContent = this.player.pelas.toLocaleString('es-ES');
        document.getElementById('hudLevel').textContent = this.getLevel();

        const wIdx = this.player.weaponIdx;
        let wLabel = (wIdx === 0 && !this.player.inv.cadena) ? 'PUÑOS' : WEAPON_NAMES[wIdx];
        if (wIdx === 2) wLabel += ` (${this.player.ammo.shotgun})`;
        if (wIdx === 3) wLabel += ` (${this.player.ammo.molotov})`;
        if (this._wl !== wLabel) {
          this._wl = wLabel;
          const ic = (wIdx === 0 && !this.player.inv.cadena) ? null : DEFAULT_ART[['item_chain', 'item_navaja', 'item_shotgun', 'item_molotov'][wIdx]];
          document.getElementById('hudWeaponLabel').innerHTML = (ic ? `<img src="${ic.u}" alt="" style="height:14px;vertical-align:middle;margin-right:4px">` : '') + wLabel;
        }

        const iv = this.player.inv, ib = document.getElementById('invBar');
        if (ib) {
          const lootV = this.player.loot.reduce((a, o) => a + o.v, 0);
          const t = `${iv.palanca ? '🔧' : '<span style="opacity:.35">🔧</span>'} ${iv.botiquin ? '🩹×' + iv.botiquin + ' ' : ''}${iv.pasamontanas ? '🎭 ' : ''}${iv.taladro ? '🪛 ' : ''}${this.player.loot.length ? '👜' + this.player.loot.length + ' (' + lootV + ')' : ''}`;
          if (this._ibT !== t) { this._ibT = t; ib.innerHTML = t; }
        }
        // Mission / Side-job Banner
        const mBanner = document.getElementById('hudMissionBanner');
        const _hx = this.player.inVehicle ? this.player.inVehicle.x : this.player.x;
        const _hy = this.player.inVehicle ? this.player.inVehicle.y : this.player.y;
        if (this.player.activeMission) {
          const am = this.player.activeMission;
          mBanner.textContent = am.type === 'hunt'
            ? `ENCARGO: RIVALES ${Math.min(am.kills, am.need)}/${am.need} · ${Math.ceil(am.timeLeft)}s`
            : `ENCARGO: ${Math.ceil(am.timeLeft)}s · ${Math.round(Math.hypot(am.targetX - _hx, am.targetY - _hy) / 8)}m`;
        } else if (this.campaignStep < this.campaignMissions.length) {
          const wpx = this.getActiveWaypoint();
          mBanner.textContent = this.campaignMissions[this.campaignStep].hudText + (wpx ? ` · ${Math.round(Math.hypot(wpx.x - _hx, wpx.y - _hy) / 8)}m` : '');
        } else {
          const conqCount = this.turfCorners.filter(c => c.conquered).length;
          mBanner.textContent = Saga.hud() || `BELLVITGE CONQUISTADO: ${conqCount}/3`;
        }

        const px = this.player.inVehicle ? this.player.inVehicle.x : this.player.x;
        const py = this.player.inVehicle ? this.player.inVehicle.y : this.player.y;
        const zone = this.getDistrictAt(px, py);
        const zEl = document.getElementById('hudDistrictName');
        zEl.textContent = zone.name;
        zEl.style.color = zone.color;

        const stars = Math.floor(this.player.calenton);
        const badgesEl = document.getElementById('hudBadges');
        badgesEl.textContent = '🚨'.repeat(stars) + '🛡️'.repeat(5 - stars);
        badgesEl.className = stars > 0 ? 'wanted-blink' : '';

        const carMini = document.getElementById('hudCarMini');
        if (this.player.inVehicle) {
          const v = this.player.inVehicle;
          const spd = Math.hypot(v.vx, v.vy);
          const kmh = Math.round(spd * 0.44);
          carMini.style.display = 'block';
          document.getElementById('hudSpeedVal').textContent = String(kmh).padStart(3, '0');
          document.getElementById('hudCarHp').textContent = Math.max(0, Math.round(v.hp / v.maxHp * 100));
          document.getElementById('hudGearVal').textContent = kmh < 5 ? 'N' : (kmh < 45 ? '1' : (kmh < 90 ? '2' : (kmh < 135 ? '3' : '4')));
        } else {
          carMini.style.display = 'none';
        }
      },

      /**
       * ========================================================================
       * 6. RENDERING PIPELINE
       * ========================================================================
       */
      // Hornea un bloque de suelo (6x6 losetas) en 4 pasos: losetas (2 pasos de 3 filas), detalle y marcas/bordillos.
      // _gcMake lo hace todo de golpe (cuando el bloque hace falta ya); la precarga por adelantado (15-precarga.js) da un paso por fotograma.
      _gcJob(cr, cc) {
        const CS = 6 * TILE_SIZE, cv = document.createElement('canvas'); cv.width = cv.height = CS;
        const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high';
        return { cr, cc, cv, g, st: 0 };
      },
      _gcStep(j) {                                                      // devuelve true al terminar
        const CH = 6, CS = CH * TILE_SIZE, { cr, cc, g } = j;
        if (j.st < 2) {
          const r0 = cr * CH + j.st * 3;
          for (let r = r0; r < r0 + 3 && r <= 39; r++) {
            const isRowRoad = this.roadTileRows.includes(r);
            for (let c = cc * CH; c < cc * CH + CH && c <= 26; c++) {
              const isColRoad = this.roadTileCols.includes(c);
              let tileTex = Mundo.tile(r) || SpriteAtlas.tex.tile_panot;
              if (isRowRoad && isColRoad) tileTex = plainCross();
              else if (isColRoad) tileTex = SpriteAtlas.tex.tile_road_v;
              else if (isRowRoad) tileTex = SpriteAtlas.tex.tile_road_h;
              else if (this.vacantLots.some(lot => c >= lot.tx && c < lot.tx + lot.tw && r >= lot.ty && r < lot.ty + lot.th)) tileTex = SpriteAtlas.tex.tile_descampado;
              { const k8 = (isRowRoad || isColRoad) ? (isRowRoad && isColRoad ? 'cross' : 'road') : (tileTex === SpriteAtlas.tex.tile_descampado ? 'lot' : 'side'); const t8 = City25.groundTile(this, c, r, k8); if (t8) tileTex = t8; }
              g.drawImage(tileTex, (c - cc * CH) * TILE_SIZE, (r - cr * CH) * TILE_SIZE, TILE_SIZE, TILE_SIZE);
            }
          }
        } else if (j.st === 2) City25.bakeChunk(g, this, cc * CS, cr * CS, CS, 1);
        else City25.bakeChunk(g, this, cc * CS, cr * CS, CS, 2);
        return ++j.st >= 4;
      },
      _gcMake(cr, cc) { const j = this._gcJob(cr, cc); while (!this._gcStep(j)); return j.cv; },
      renderGroundTiles(ctx, w, h) {
        const halfW = (w / 2) / this.camera.zoom + TILE_SIZE;
        const halfH = (h / 2) / this.camera.zoom + TILE_SIZE;
        const startCol = Math.max(0, Math.floor((this.camera.x - halfW) / TILE_SIZE));
        const endCol = Math.min(26, Math.ceil((this.camera.x + halfW) / TILE_SIZE));
        const startRow = Math.max(0, Math.floor((this.camera.y - halfH) / TILE_SIZE));
        const endRow = Math.min(39, Math.ceil((this.camera.y + halfH) / TILE_SIZE));
        if (!this._tileEnv && ENV.ok('tile_asfalto') && ENV.ok('tile_acera')) { this._tileEnv = true; const T = SpriteAtlas.tex; const mk = (im) => { const c = document.createElement('canvas'); c.width = c.height = 96; c.getContext('2d').drawImage(im, 0, 0, 96, 96); return c; }; T.tile_road_v = mk(ENV.tile_asfalto); T.tile_road_h = SpriteAtlas.rotateCanvas90(T.tile_road_v); T.tile_panot = mk(ENV.tile_acera); }

        // suelo horneado en bloques de 6x6 losetas: 6 drawImage por fotograma en vez de ~170
        const T = SpriteAtlas.tex, sigT = [T.tile_panot, T.tile_road_v, T.tile_road_h, T.tile_descampado, plainCross(), Mundo.tile(30), Mundo.tile(34), this.vacantLots.length, City25.groundSig()];
        if (!this._gcS || sigT.some((x, i) => x !== this._gcS[i])) { this._gc = {}; this._gcU = {}; this._gcS = sigT; }
        const CH = 6, CS = CH * TILE_SIZE; this._gcF = (this._gcF || 0) + 1; this._gcU = this._gcU || {};
        for (let cr = Math.floor(startRow / CH); cr <= Math.floor(endRow / CH); cr++) {
          for (let cc = Math.floor(startCol / CH); cc <= Math.floor(endCol / CH); cc++) {
            const key = cr * 100 + cc; let cv = this._gc[key]; this._gcU[key] = this._gcF;
            if (!cv) { cv = this._gcMake(cr, cc); this._gc[key] = cv; }
            ctx.drawImage(cv, cc * CS, cr * CS, CS + 1, CS + 1);
          }
        }
        // máximo 14 bloques (~18 MB): se liberan los que llevan más tiempo sin verse
        const keys = Object.keys(this._gc);
        const cap = this._gcCap || 14; if (keys.length > cap) { keys.sort((a, b) => (this._gcU[a] || 0) - (this._gcU[b] || 0)); for (let i = 0; i < keys.length - cap; i++) { if (this._gcU[keys[i]] === this._gcF) break; const cv = this._gc[keys[i]]; cv.width = cv.height = 0; delete this._gc[keys[i]]; delete this._gcU[keys[i]]; } }
      },

      render() {
        if (Interior.on) { Interior.render(); return; }
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = (window.__coarse === undefined ? (window.__coarse = matchMedia('(pointer:coarse)').matches) : window.__coarse) ? 'low' : 'high';

        ctx.fillStyle = '#0c0b0e';
        ctx.fillRect(0, 0, w, h);

        const shakeX = this.camera.shake > 0 ? (Math.random() - 0.5) * this.camera.shake : 0;
        const shakeY = this.camera.shake > 0 ? (Math.random() - 0.5) * this.camera.shake : 0;

        ctx.save();
        ctx.translate(w / 2 + shakeX, h / 2 + shakeY);
        ctx.scale(this.camera.zoom, this.camera.zoom);
        ctx.translate(-this.camera.x, -this.camera.y);

        this.renderGroundTiles(ctx, w, h);
        this.renderTerrain(ctx, w, h);

        // Territory border lines
        ctx.strokeStyle = 'rgba(74, 222, 128, 0.55)';
        ctx.lineWidth = 4;
        ctx.setLineDash([24, 18]);
        ctx.beginPath(); ctx.moveTo(0, 820); ctx.lineTo(WORLD_SIZE, 820); ctx.stroke();
        ctx.strokeStyle = 'rgba(248, 113, 113, 0.55)';
        ctx.beginPath(); ctx.moveTo(0, 1600); ctx.lineTo(WORLD_SIZE, 1600); ctx.stroke();
        ctx.setLineDash([]);

        // Conquerable Bellvitge Turf Corners
        this.turfCorners.forEach(tc => {
          ctx.strokeStyle = tc.conquered ? '#4ade80' : '#ef4444';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(tc.x, tc.y, 44, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = tc.conquered ? 'rgba(20, 83, 45, 0.85)' : 'rgba(127, 29, 29, 0.85)';
          ctx.fillRect(tc.x - 84, tc.y - 66, 168, 20);
          ctx.fillStyle = tc.conquered ? '#86efac' : '#fca5a5';
          ctx.font = 'bold 11px Share Tech Mono';
          ctx.textAlign = 'center';
          ctx.fillText(tc.conquered ? `🎨 B'84 · ${tc.name}` : `🏴 ${tc.name}`, tc.x, tc.y - 52);
        });

        if (!City25.ownMarkings()) this.renderRoadMarkings(ctx);
        this.renderStations(ctx);
        this.renderPuddles(ctx);
        // Persistent Skid & Scorch Marks
        this.skidMarks.forEach(s => {
          if (s.isScorch) {
            ctx.fillStyle = `rgba(10, 8, 8, ${Math.min(0.85, s.life * 0.15)})`;
            ctx.beginPath(); ctx.arc(s.x, s.y, 34, 0, Math.PI * 2); ctx.fill();
          } else {
            ctx.fillStyle = `rgba(8, 8, 10, ${Math.min(0.72, s.life * 0.12)})`;
            ctx.fillRect(s.x - 4, s.y - 4, 8, 8);
          }
        });

        this.renderGore(ctx);

        // Fire Zones & Neighbor Barricades
        this.fireZones.forEach(fz => {
          ctx.fillStyle = 'rgba(249, 115, 22, 0.55)';
          ctx.beginPath(); ctx.arc(fz.x, fz.y, 38 + Math.sin(this.tick * 18) * 4, 0, Math.PI * 2); ctx.fill();
        });

        this.neighborBarricades.forEach(nb => {
          const dTex = SpriteAtlas.tex.prop_dumpster_2;
          ctx.drawImage(dTex, nb.x - TW(dTex) / 2, nb.y - TH(dTex) / 2, TW(dTex), TH(dTex));
        });

        this.roadblocks.forEach(rb => {
          ctx.save();
          ctx.translate(rb.x, rb.y);
          ctx.rotate(rb.angle);
          const avTex = SpriteAtlas.tex.avia;
          ctx.drawImage(avTex, -TW(avTex) / 2, -TH(avTex) / 2, TW(avTex), TH(avTex));
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(-35, -18, 70, 4);
          ctx.restore();
        });

        if (window.Zonas) Zonas.draw(ctx, this.camera, this.canvas.width, this.canvas.height, this.tick);
        V5.renderGround(ctx);
        // Urban Props
        this.props.forEach(pr => {
          if (Math.abs(pr.x - this.camera.x) > this.canvas.width / 2 / this.camera.zoom + 120 || Math.abs(pr.y - this.camera.y) > this.canvas.height / 2 / this.camera.zoom + 120) return;
          if (pr.sprite && pr.sprite.indexOf('prop_dumpster') === 0 && City25.drawSprite(ctx, 'props/contenedor', pr.x, pr.y + 14, 0.42)) return;
          if (pr.sprite === 'prop_kiosk' && City25.drawSprite(ctx, 'props/quiosco_prensa', pr.x, pr.y + 30, 0.5)) return;
          const pTex = SpriteAtlas.tex[pr.sprite];
          if (pTex) ctx.drawImage(pTex, pr.x - TW(pTex) / 2, pr.y - TH(pTex) / 2, TW(pTex), TH(pTex));
        });

        City25.drawGround(ctx, this);

        // Buildings with 2.5D Extruded Walls + Custom NB3 Rooftop Sprites
        this.buildings.forEach(b => {
          { const hw = this.canvas.width / 2 / this.camera.zoom + 50, hh = this.canvas.height / 2 / this.camera.zoom + 50; if (b.x > this.camera.x + hw || b.x + b.w < this.camera.x - hw || b.y > this.camera.y + hh || b.y + b.h < this.camera.y - hh) return; }
          if (b.custom && !City25.active(b)) { this.drawCustomBuilding(ctx, b); return; }
          if (City25.drawInside(ctx, b, this)) return;
          ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
          ctx.fillRect(b.x + 14, b.y + 14, b.w, b.h);
          ctx.fillStyle = b.wall;
          ctx.fillRect(b.x, b.y, b.w, b.h);
          ctx.strokeStyle = '#18181b';
          ctx.lineWidth = 2;
          ctx.strokeRect(b.x, b.y, b.w, b.h);

          const offX = Math.max(-14, Math.min(14, (b.x + b.w / 2 - this.camera.x) * 0.025));
          const offY = Math.max(-14, Math.min(14, (b.y + b.h / 2 - this.camera.y) * 0.025));
          const rx = b.x + offX;
          const ry = b.y + offY;

          if (ENV.ok('roof_nave') && ENV.ok('env_banco') && ENV.ok('roof_bloque') && ENV.ok('roof_neon') && ENV.ok('roof_modernista')) { const T = SpriteAtlas.tex; T.roof_bank = ENV.env_banco; T.roof_bloques = ENV.roof_bloque; T.roof_taller = ENV.roof_nave; T.roof_barchato = ENV.roof_neon; T.roof_billar = ENV.roof_neon; T.roof_pharmacy = ENV.roof_modernista; if (ENV.ok('roof_trastero')) T.roof_trastero = ENV.roof_trastero; }
          if (b.roofKey === 'roof_trastero' && !ENV.ok('roof_trastero') && SPR.ok('fachada_el_trastero')) SpriteAtlas.tex.roof_trastero = SPR.fachada_el_trastero;
          const customRoof = SpriteAtlas.tex[b.roofKey];
          if (customRoof) {
            { const k = (b.w | 0) + 'x' + (b.h | 0); let cs = customRoof._sc && customRoof._sc[k];
              if (!cs && customRoof.width) { cs = document.createElement('canvas'); cs.width = Math.round(b.w); cs.height = Math.round(b.h); const g2 = cs.getContext('2d'); g2.imageSmoothingQuality = 'high'; g2.drawImage(customRoof, 0, 0, cs.width, cs.height); (customRoof._sc = customRoof._sc || {})[k] = cs; }
              ctx.drawImage(cs || customRoof, rx, ry, b.w, b.h); }
            ctx.save(); ctx.globalAlpha = 1 - 0.7 * (this.busy || 0);
            ctx.fillStyle = 'rgba(10, 10, 14, 0.84)';
            ctx.fillRect(rx + 18, ry + b.h - 22, b.w - 36, 18);
            ctx.fillStyle = b.neonColor;
            ctx.font = 'bold 11px Share Tech Mono';
            ctx.textAlign = 'center';
            ctx.fillText(`${b.name} · ${b.tag}`, rx + b.w / 2, ry + b.h - 9); ctx.restore();
          } else {
            ctx.fillStyle = b.roof;
            ctx.fillRect(rx + 8, ry + 8, b.w - 16, b.h - 16);
            ctx.strokeStyle = b.neonColor;
            ctx.lineWidth = 3;
            ctx.strokeRect(rx, ry, b.w, b.h);
            ctx.fillStyle = b.neonColor;
            ctx.font = 'bold 16px Chakra Petch';
            ctx.textAlign = 'center';
            if (this.darkness > 0.3) { ctx.shadowColor = b.neonColor; ctx.shadowBlur = 16 * this.darkness; }
            ctx.fillText(b.neon, rx + b.w / 2, ry + b.h / 2 - 4);
            ctx.shadowBlur = 0;
            ctx.fillStyle = '#e7e5e4';
            ctx.font = '11px Share Tech Mono';
            ctx.fillText(b.tag, rx + b.w / 2, ry + b.h / 2 + 15);
          }

          if (b.doorX !== null) {
            const pulse = 0.5 + 0.5 * Math.sin(this.tick * 5);
            ctx.fillStyle = b.cooldown > 0 ? 'rgba(100,116,139,0.4)' : `rgba(255, 183, 3, ${0.35 + pulse * 0.35})`;
            ctx.beginPath(); ctx.arc(b.doorX, b.doorY, 24, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = b.neonColor; ctx.lineWidth = 2; ctx.stroke();
          }
        });

        // Payphone Booths
        this.booths.forEach(bt => {
          const bTex = SpriteAtlas.tex.prop_booth;
          if (!City25.drawBooth(ctx, bt)) ctx.drawImage(bTex, bt.x - TW(bTex) / 2, bt.y - TH(bTex) / 2, TW(bTex), TH(bTex));
          if (bt.ringing) {
            const ringR = 22 + Math.sin(this.tick * 10) * 6;
            ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(bt.x, bt.y, ringR, 0, Math.PI * 2); ctx.stroke();
            ctx.fillStyle = '#fef08a'; ctx.font = 'bold 11px Share Tech Mono'; ctx.textAlign = 'center';
            ctx.fillText('☎️ ENCARGO', bt.x, bt.y - 26);
          }
        });

        // Streetlights
        this.streetlights.forEach(sl => {
          if (Math.abs(sl.x - this.camera.x) > 900 || Math.abs(sl.y - this.camera.y) > 700) return;
          if (City25.drawLamp(ctx, sl)) return;
          const slTex = SpriteAtlas.tex.prop_streetlight;
          ctx.drawImage(slTex, sl.x - TW(slTex) / 2, sl.y - TH(slTex) / 2, TW(slTex), TH(slTex));
        });

        // Vehicles + Radio Cassette "Tirón" Sparkle Indicator
        this.vehicles.forEach(v => {
          if (Math.abs(v.x - this.camera.x) > this.canvas.width / 2 / this.camera.zoom + 160 || Math.abs(v.y - this.camera.y) > this.canvas.height / 2 / this.camera.zoom + 160) return;
          const tex = SpriteAtlas.tex[v.sprite] || SpriteAtlas.tex[(VEHICLES[v.specKey] || {}).isPolice ? 'horizon_zeta' : 'r5copa'] || SpriteAtlas.tex.seat1430_red;
          const isPlayerCar = v === this.player.inVehicle;
          const steer = isPlayerCar ? this.player.steerVisual : 0;
          const braking = isPlayerCar && (this.keys['KeyS'] || this.keys['ArrowDown'] || TouchInput.buttons.brake);

          if (!DirVeh.draw(ctx, v, braking, this.tick)) {
          ctx.save();
          ctx.translate(v.x + 5, v.y + 7);
          ctx.rotate(v.angle);
          ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
          ctx.fillRect(-TW(tex) / 2, -TH(tex) / 2, TW(tex), TH(tex));
          ctx.restore();

          ctx.save();
          ctx.translate(v.x, v.y);
          ctx.rotate(v.angle);

          if (!tex.lw && v.specKey !== 'vespino') {
            const hw = tex.width / 2;
            const hh = tex.height / 2;
            ctx.fillStyle = '#09090b';
            ctx.fillRect(-hw + 7, -hh - 2, 10, 4);
            ctx.fillRect(-hw + 7, hh - 2, 10, 4);
            [-hh, hh].forEach(wy => {
              ctx.save(); ctx.translate(hw - 12, wy); ctx.rotate(steer);
              ctx.fillStyle = '#09090b'; ctx.fillRect(-5, -2, 10, 4); ctx.restore();
            });
          }

          ctx.drawImage(tex, -TW(tex) / 2, -TH(tex) / 2, TW(tex), TH(tex));

          if (!tex.lw || braking) {
            ctx.fillStyle = braking ? '#ff2a2a' : '#991b1b';
            ctx.fillRect(-TW(tex) / 2 + 1, -TH(tex) / 2 + 3, 3, 4);
            ctx.fillRect(-TW(tex) / 2 + 1, TH(tex) / 2 - 7, 3, 4);
          }

          if (v.sirenOn) {
            const red = Math.floor(this.tick * 11) % 2 === 0;
            ctx.fillStyle = red ? '#ef4444' : '#38bdf8'; ctx.fillRect(-3, -7, 5, 6);
            ctx.fillStyle = red ? '#38bdf8' : '#ef4444'; ctx.fillRect(-3, 1, 5, 6);
          }
          ctx.restore();
          }

          // Sparkle cassette icon above parked cars with removable radio cassette
          if (v.hasRadio && !v.isCivilTraffic && !isPlayerCar) {
            const bob = Math.sin(this.tick * 6) * 3;
            ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
            ctx.fillRect(v.x - 26, v.y - 34 + bob, 52, 15);
            ctx.fillStyle = '#fbbf24';
            ctx.font = 'bold 10px Share Tech Mono';
            ctx.textAlign = 'center';
            const rIc = SpriteAtlas.tex.item_radio;
            if (rIc && rIc.lw) ctx.drawImage(rIc, v.x - 23, v.y - 33 + bob, 17, 12);
            ctx.fillText(rIc && rIc.lw ? 'TIRÓN' : '📻TIRÓN', v.x + (rIc && rIc.lw ? 8 : 0), v.y - 23 + bob);
          }
        });

        // Animated Pedestrians & Rival Lieutenants
        this.peds.forEach(p => {
          if (Math.abs(p.x - this.camera.x) > this.canvas.width / 2 / this.camera.zoom + 110 || Math.abs(p.y - this.camera.y) > this.canvas.height / 2 / this.camera.zoom + 110) return;
          const roleKey = p.charRole || 'civil';
          const base0 = SpriteAtlas.tex[`char_${roleKey}_0`];
          const hi = base0 && base0.lw;
          const frame = hi ? 0 : 1 + (Math.floor(p.walkPhase || 0) % 3);
          const tex = SpriteAtlas.tex[`char_${roleKey}_${frame}`] || base0;
          const pMoving = p._lp !== (p.walkPhase || 0); p._lp = p.walkPhase || 0;
          ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
          ctx.beginPath(); ctx.ellipse(p.x + 3, p.y + 6, 11, 7, 0, 0, Math.PI * 2); ctx.fill();
          const atlasNPC = CharArt.drawNPC(ctx, p, pMoving, roleKey);
          if (atlasNPC) {}
          else if (p.bb && V6I.ok(p.bb)) v6bill(ctx, p.bb, p.x, p.y, Math.cos(p.angle) < -0.2, pMoving ? Math.sin((p.walkPhase || 0) * 2) * 1.2 : 0, 38, p);
          else if (hi) drawPerson(ctx, tex, p, pMoving);
          else {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.angle);
            ctx.drawImage(tex, -TW(tex) / 2, -TH(tex) / 2, TW(tex), TH(tex));
            ctx.restore();
          }

          if (atlasNPC) {
            if (p.abuela && p.bag && SPR.ok('abuela_bolso') && Math.hypot(this.player.x - p.x, this.player.y - p.y) < 130) ctx.drawImage(SPR.abuela_bolso, p.x - 7, p.y - 32 + Math.sin(this.tick * 4) * 2, 14, 14);
          } else if (p.abuela && SPR.ok('abuela_caminando')) {
            const fl = p.aiState === 'flee' && p.bag === false ? 'abuela_asustada' : 'abuela_caminando', im = SPR[fl];
            const hh = 30, ww = hh * im.naturalWidth / im.naturalHeight, bob = Math.sin((p.walkPhase || 0) * 2) * 0.8;
            ctx.save(); ctx.translate(p.x, p.y + bob); if (Math.cos(p.angle) < -0.2) ctx.scale(-1, 1);
            ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(0, hh * 0.38, ww * 0.35, 3, 0, 0, 7); ctx.fill();
            ctx.drawImage(im, -ww / 2, -hh * 0.62, ww, hh); ctx.restore();
            if (p.bag && Math.hypot(this.player.x - p.x, this.player.y - p.y) < 130 && SPR.ok('abuela_bolso')) ctx.drawImage(SPR.abuela_bolso, p.x - 7, p.y - 32 + Math.sin(this.tick * 4) * 2, 14, 14);
          } else if (p.abuela) {
            ctx.fillStyle = '#d4d4d8'; ctx.beginPath(); ctx.arc(p.x, p.y, 6.2, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#f4f4f5'; ctx.beginPath(); ctx.arc(p.x - Math.cos(p.angle) * 3, p.y - Math.sin(p.angle) * 3, 3.4, 0, Math.PI * 2); ctx.fill();
            if (p.bag) {
              const bx = p.x + Math.cos(p.angle + Math.PI / 2) * 10, by = p.y + Math.sin(p.angle + Math.PI / 2) * 10;
              ctx.save(); ctx.translate(bx, by); ctx.rotate(p.angle); ctx.fillStyle = '#7c2d12'; ctx.fillRect(-4, -3.5, 8, 7); ctx.fillStyle = '#fbbf24'; ctx.fillRect(-1, -1, 2, 2); ctx.restore();
              if (Math.hypot(this.player.x - p.x, this.player.y - p.y) < 130) { ctx.font = '13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('👜', p.x, p.y - 20 + Math.sin(this.tick * 4) * 2); }
            }
          }
          if (p.role === 'rival_lt') {
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(p.x - 16, p.y - 24, 32 * (p.hp / p.maxHp), 4);
          } else if (p.aiState === 'snitch') {
            ctx.fillStyle = '#ef4444';
            ctx.beginPath(); ctx.arc(p.x, p.y - 24, 9, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ffffff'; ctx.font = 'bold 12px Share Tech Mono'; ctx.textAlign = 'center';
            ctx.fillText('!', p.x, p.y - 20);
          }
        });

        // Player Character on Foot
        if (!this.player.inVehicle) {
          const hiP = SpriteAtlas.tex.char_quinqui_0 && SpriteAtlas.tex.char_quinqui_0.lw;
          const frameIdx = hiP ? 0 : (this.player.isMoving ? (1 + (Math.floor(this.player.walkPhase) % 3)) : 0);
          const pTex = SpriteAtlas.tex[`char_quinqui_${frameIdx}`] || SpriteAtlas.tex.char_quinqui_0;
          ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
          ctx.beginPath(); ctx.ellipse(this.player.x + 3, this.player.y + 6, 11, 7, 0, 0, Math.PI * 2); ctx.fill();
          const pWeapon = (c, ww, hh) => {
            const wi = this.player.weaponIdx || 0;
            if (wi === 0 && !(this.player.inv && this.player.inv.cadena)) return;   // con los puños no se lleva nada en la mano
            const it = SpriteAtlas.tex[['item_chain', 'item_navaja', 'item_shotgun', 'item_molotov'][wi]];
            if (!it || !it.lw) return;
            const sc = [0.62, 0.55, 0.62, 0.55][wi], iw = it.lw * sc, ih = it.lh * sc, cd = this.player.attackCd || 0;
            const rec = wi === 2 ? Math.min(1, cd / 0.3) * 4 : 0;
            const swing = wi < 2 ? Math.min(1, cd / 0.38) * 1.3 : 0;
            c.save(); c.translate(ww * 0.16 - rec, hh * 0.2); c.rotate(-swing * (wi === 0 ? 1 : 0.7));
            c.drawImage(it, -iw * 0.15, -ih / 2, iw, ih); c.restore();
          };
          if (CharArt.drawCrew(ctx, CharArt.crewIdOf(this.player.charIdx), this.player, pWeapon)) {}
          else if (hiP) drawPerson(ctx, pTex, this.player, this.player.isMoving, pWeapon);
          else {
            ctx.save();
            ctx.translate(this.player.x, this.player.y);
            ctx.rotate(this.player.angle);
            ctx.drawImage(pTex, -TW(pTex) / 2, -TH(pTex) / 2, TW(pTex), TH(pTex));
            ctx.restore();
          }
        }

        V5.renderWorld(ctx);
        this.renderCanopy(ctx);
        this.renderTrafficLights(ctx);
        City25.drawOverhang(ctx, this);

        // Bullets, Molotovs, Particles & Popups
        this.bullets.forEach(b => {
          ctx.fillStyle = b.fromPlayer ? '#fef08a' : '#f87171';
          ctx.beginPath(); ctx.arc(b.x, b.y, 3.5, 0, Math.PI * 2); ctx.fill();
        });

        this.molotovs.forEach(m => {
          ctx.fillStyle = '#f97316';
          ctx.beginPath(); ctx.arc(m.x, m.y, 6, 0, Math.PI * 2); ctx.fill();
        });

        this.particles.forEach(pt => {
          if (pt.spark) {
            ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = pt.color;
            ctx.globalAlpha = Math.min(1, pt.life * 3); ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(pt.x, pt.y); ctx.lineTo(pt.x - pt.vx * 0.035, pt.y - pt.vy * 0.035); ctx.stroke(); ctx.restore();
            return;
          }
          if (pt.glow) {
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            const r = pt.size * Math.max(0.3, pt.life) * 1.6;
            const g = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, r);
            g.addColorStop(0, pt.color); g.addColorStop(1, 'rgba(255,80,0,0)');
            ctx.fillStyle = g; ctx.fillRect(pt.x - r, pt.y - r, r * 2, r * 2); ctx.restore();
            return;
          }
          ctx.fillStyle = pt.color;
          ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size * Math.max(0.2, pt.life), 0, Math.PI * 2); ctx.fill();
        });

        this.popups.forEach(pp => {
          ctx.fillStyle = pp.color;
          ctx.font = 'bold 14px Chakra Petch';
          ctx.textAlign = 'center';
          ctx.fillText(pp.text, pp.x, pp.y);
        });

        // Anillo bajo el jugador: en medio de la pelea siempre se ve donde estas
        { const pv = this.player.inVehicle, qx = pv ? pv.x : this.player.x, qy = pv ? pv.y : this.player.y, R = pv ? 34 : 20, bz = this.busy || 0;
          ctx.save(); ctx.strokeStyle = `rgba(253,230,138,${0.4 + 0.4 * bz})`; ctx.lineWidth = 2; ctx.setLineDash([6, 5]); ctx.lineDashOffset = -this.tick * 14;
          ctx.beginPath(); ctx.ellipse(qx, qy + (pv ? 4 : 10), R, R * 0.5, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }

        // Objective Waypoint Arrow (for active side-mission OR campaign objective!)
        const waypoint = this.getActiveWaypoint();
        if (waypoint) {
          const px = this.player.inVehicle ? this.player.inVehicle.x : this.player.x;
          const py = this.player.inVehicle ? this.player.inVehicle.y : this.player.y;
          const ang = Math.atan2(waypoint.y - py, waypoint.x - px);
          const ax = px + Math.cos(ang) * 68;
          const ay = py + Math.sin(ang) * 68;

          ctx.save();
          ctx.translate(ax, ay);
          ctx.rotate(ang);
          ctx.fillStyle = waypoint.color;
          ctx.beginPath();
          ctx.moveTo(14, 0); ctx.lineTo(-8, -9); ctx.lineTo(-4, 0); ctx.lineTo(-8, 9);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        ctx.restore();

        // Time-of-Day Lighting Pass
        if (!Lux.render(this, w, h, shakeX, shakeY)) this.renderDynamicLighting(w, h, shakeX, shakeY);
        this.renderColorFx(w, h, shakeX, shakeY);
        this.renderOverlays(ctx, w, h);
        V5.renderScreen(ctx, w, h, shakeX, shakeY);

        // Circular Radar & Full Map Overlay
        this.renderCircularRadar(ctx, w);
        FullMap.frame(this.fullMapOpen);
      },

      getActiveWaypoint() {
        const gw = Golpe.waypoint(); if (gw) return gw;
        if (this.player.activeMission) {
          return { x: this.player.activeMission.targetX, y: this.player.activeMission.targetY, color: '#4ade80' };
        }
        if (this.campaignStep === 0) return { x: 1440, y: 980, color: '#38bdf8' }; // Bar El Chato
        if (this.campaignStep === 1) {
          return this.hasPharmacyStash ? { x: 1440, y: 980, color: '#38bdf8' } : { x: 470, y: 980, color: '#22c55e' };
        }
        if (this.campaignStep === 2) return { x: 470, y: 545, color: '#4ade80' }; // Piso Franco
        if (this.campaignStep === 3) {
          return this.hasBankLootM4 ? { x: 470, y: 545, color: '#4ade80' } : { x: 960, y: 980, color: '#facc15' };
        }
        return null;
      },

      renderDynamicLighting(w, h, shakeX, shakeY) {
        const eff = Math.min(1, this.darkness + this.rainAmt * 0.28);
        if (eff < 0.02) return;
        const lctx = this.lightCtx;
        lctx.globalCompositeOperation = 'source-over';
        lctx.clearRect(0, 0, w, h);
        if (eff <= 0.5) {
          lctx.fillStyle = `rgba(58, 28, 12, ${0.22 * (eff / 0.5)})`;
        } else {
          const t = (eff - 0.5) / 0.5;
          lctx.fillStyle = `rgba(${Math.round(58 - 48 * t)}, ${Math.round(28 - 16 * t)}, ${Math.round(12 + 10 * t)}, ${0.22 + 0.22 * t})`;
        }
        lctx.fillRect(0, 0, w, h);

        lctx.save();
        lctx.translate(w / 2 + shakeX, h / 2 + shakeY);
        lctx.scale(this.camera.zoom, this.camera.zoom);
        lctx.translate(-this.camera.x, -this.camera.y);
        lctx.globalCompositeOperation = 'destination-out';

        this.streetlights.forEach(sl => {
          if (this.blackout > 0) return;
          if (Math.abs(sl.x - this.camera.x) > 850 || Math.abs(sl.y - this.camera.y) > 650) return;
          const g = lctx.createRadialGradient(sl.x, sl.y, 10, sl.x, sl.y, 175);
          g.addColorStop(0, 'rgba(0,0,0,0.9)'); g.addColorStop(1, 'rgba(0,0,0,0)');
          lctx.fillStyle = g; lctx.beginPath(); lctx.arc(sl.x, sl.y, 175, 0, Math.PI * 2); lctx.fill();
        });

        this.vehicles.forEach(v => {
          if (Math.abs(v.x - this.camera.x) > 850 || Math.abs(v.y - this.camera.y) > 650) return;
          lctx.save(); lctx.translate(v.x, v.y); lctx.rotate(v.angle);
          const cone = lctx.createRadialGradient(20, 0, 8, 130, 0, 155);
          cone.addColorStop(0, 'rgba(0,0,0,0.95)'); cone.addColorStop(1, 'rgba(0,0,0,0)');
          lctx.fillStyle = cone; lctx.beginPath();
          lctx.moveTo(18, -8); lctx.lineTo(185, -62); lctx.lineTo(185, 62); lctx.lineTo(18, 8);
          lctx.closePath(); lctx.fill(); lctx.restore();
        });

        lctx.globalCompositeOperation = 'lighter';
        this.streetlights.forEach(sl => {
          if (this.blackout > 0) return;
          if (Math.abs(sl.x - this.camera.x) > 850 || Math.abs(sl.y - this.camera.y) > 650) return;
          const g = lctx.createRadialGradient(sl.x, sl.y, 4, sl.x, sl.y, 135);
          g.addColorStop(0, 'rgba(255, 165, 60, 0.22)'); g.addColorStop(1, 'rgba(255, 165, 60, 0)');
          lctx.fillStyle = g; lctx.beginPath(); lctx.arc(sl.x, sl.y, 135, 0, Math.PI * 2); lctx.fill();
        });

        lctx.restore();
        this.ctx.drawImage(this.lightCanvas, 0, 0);
      },

      renderCircularRadar(ctx, w) {
        const r = 64;
        const cx = w - r - 12;
        const cy = r + 10;
        const px = this.player.inVehicle ? this.player.inVehicle.x : this.player.x;
        const py = this.player.inVehicle ? this.player.inVehicle.y : this.player.y;
        const scale = 0.12;

        ctx.save();
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
        ctx.fillStyle = 'rgba(14, 16, 20, 0.9)'; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
        if (!FullMap.base) { try { FullMap.bake(); } catch (e) {} }
        if (FullMap.base) { const B = FullMap.base, dx = cx + (WORLD_X0 - px) * scale, dy = cy - py * scale, dw = (WORLD_X1 - WORLD_X0) * scale, dh = WORLD_H * scale;
          const x0 = Math.max(dx, cx - r), y0 = Math.max(dy, cy - r), x1 = Math.min(dx + dw, cx + r), y1 = Math.min(dy + dh, cy + r);
          if (x1 > x0 && y1 > y0) ctx.drawImage(B, (x0 - dx) / dw * B.width, (y0 - dy) / dh * B.height, (x1 - x0) / dw * B.width, (y1 - y0) / dh * B.height, x0, y0, x1 - x0, y1 - y0); }
        else { ctx.fillStyle = 'rgba(34, 90, 48, 0.6)'; ctx.fillRect(cx + (WORLD_X0 - px) * scale, cy - r, -WORLD_X0 * scale, r * 2); }
        if (window.Zonas) Zonas.fog(ctx, x => cx + (x - px) * scale, y => cy + (y - py) * scale, 0.78);
        const wpR = this.getActiveWaypoint(), pul = (performance.now() / 1000) % 1;
        this.stations.forEach(st => { const sx = cx + (st.x - px) * scale, sy = cy + (st.y - py) * scale; if (Math.hypot(sx - cx, sy - cy) < r) { ctx.fillStyle = '#f59e0b'; ctx.fillRect(sx - 2, sy - 2, 4, 4); } });

        this.vehicles.forEach(v => {
          if (!v.isPoliceAI) return;
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath(); ctx.arc(cx + (v.x - px) * scale, cy + (v.y - py) * scale, 3, 0, Math.PI * 2); ctx.fill();
        });

        this.peds.forEach(p => {
          if (p.role !== 'rival' && p.role !== 'rival_lt') return;
          const rx = cx + (p.x - px) * scale, ry = cy + (p.y - py) * scale;
          if (Math.hypot(rx - cx, ry - cy) > r) return;
          ctx.fillStyle = p.role === 'rival_lt' ? '#fb923c' : '#ef4444';
          ctx.fillRect(rx - 1.5, ry - 1.5, 3, 3);
        });

        const wp = this.getActiveWaypoint();
        if (wp) {
          const wx = Math.max(cx - r + 6, Math.min(cx + r - 6, cx + (wp.x - px) * scale));
          const wy = Math.max(cy - r + 6, Math.min(cy + r - 6, cy + (wp.y - py) * scale));
          ctx.fillStyle = wp.color;
          ctx.beginPath(); ctx.arc(wx, wy, 4, 0, Math.PI * 2); ctx.fill();
        }

        const pv = this.player.inVehicle, ang = pv ? pv.angle : (this.player.angle || 0);
        ctx.strokeStyle = 'rgba(255,255,255,' + (1 - pul) + ')'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, 5 + pul * 12, 0, Math.PI * 2); ctx.stroke();
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#d97706'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-5, -5.5); ctx.lineTo(-2, 0); ctx.lineTo(-5, 5.5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
        const vg = ctx.createRadialGradient(cx, cy, r * 0.6, cx, cy, r); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)'); ctx.fillStyle = vg; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
        ctx.restore();

        ctx.strokeStyle = '#2b1d0e'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, r + 1, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#c28b44'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.moveTo(cx, cy - r - 7); ctx.lineTo(cx - 4, cy - r + 1); ctx.lineTo(cx + 4, cy - r + 1); ctx.fill();
      },

      renderFullMapOverlay(ctx, w, h) {
        ctx.save();
        ctx.fillStyle = 'rgba(8, 8, 12, 0.92)';
        ctx.fillRect(0, 0, w, h);

        const worldW = WORLD_X1 - WORLD_X0;
        const scale = Math.min((w - 40) / worldW, (h - 100) / WORLD_SIZE);
        const mw = worldW * scale, mh = WORLD_SIZE * scale;
        const mx = (w - mw) / 2, my = (h - mh) / 2 + 12;
        const X = (x) => mx + (x - WORLD_X0) * scale, Y = (y) => my + y * scale;

        ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 3;
        ctx.strokeRect(mx, my, mw, mh);
        // montaña
        ctx.fillStyle = 'rgba(34, 90, 48, 0.5)'; ctx.fillRect(mx, my, -WORLD_X0 * scale, mh);
        // ciudad: distritos
        ctx.fillStyle = 'rgba(74, 222, 128, 0.14)'; ctx.fillRect(X(0), my, WORLD_SIZE * scale, 820 * scale);
        ctx.fillStyle = 'rgba(255, 183, 3, 0.10)'; ctx.fillRect(X(0), Y(820), WORLD_SIZE * scale, 780 * scale);
        ctx.fillStyle = 'rgba(248, 113, 113, 0.14)'; ctx.fillRect(X(0), Y(1600), WORLD_SIZE * scale, (WORLD_SIZE - 1600) * scale);
        // playa y mar
        ctx.fillStyle = 'rgba(226, 200, 143, 0.55)'; ctx.fillRect(X(WORLD_SIZE), my, (shoreX(0) - WORLD_SIZE) * scale, mh);
        ctx.fillStyle = 'rgba(30, 100, 170, 0.7)'; ctx.beginPath(); ctx.moveTo(X(WORLD_X1), my);
        for (let y = 0; y <= WORLD_SIZE; y += 60) ctx.lineTo(X(shoreX(y)), Y(y));
        ctx.lineTo(X(WORLD_X1), my + mh); ctx.closePath(); ctx.fill();
        // carretera del Tibidabo
        ctx.strokeStyle = 'rgba(200,200,200,0.7)'; ctx.lineWidth = 2;
        [this.mtRoad, this.mtSpur].forEach(rd => { ctx.beginPath(); rd.forEach((p, i) => i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1]))); ctx.stroke(); });

        this.buildings.forEach(b => {
          ctx.fillStyle = b.neonColor;
          ctx.fillRect(X(b.x), Y(b.y), Math.max(4, b.w * scale), Math.max(4, b.h * scale));
          ctx.fillStyle = '#fff'; ctx.font = 'bold 10px Share Tech Mono'; ctx.textAlign = 'center';
          ctx.fillText(b.name, X(b.x + b.w / 2), Y(b.y + b.h / 2) + 3);
        });
        this.stations.forEach(st => { ctx.fillStyle = '#facc15'; ctx.fillText('⛽', X(st.x), Y(st.y)); });

        this.turfCorners.forEach(tc => {
          ctx.fillStyle = tc.conquered ? '#4ade80' : '#ef4444';
          ctx.beginPath(); ctx.arc(X(tc.x), Y(tc.y), 6, 0, Math.PI * 2); ctx.fill();
        });

        const px = this.player.inVehicle ? this.player.inVehicle.x : this.player.x;
        const py = this.player.inVehicle ? this.player.inVehicle.y : this.player.y;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(X(px), Y(py), 6, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = '#ffb703'; ctx.font = 'bold 16px Chakra Petch'; ctx.textAlign = 'center';
        ctx.fillText('MAPA DE BARCELONA \'84 (Pulsa [M] o [MAPA] para cerrar)', w / 2, my - 12);
        ctx.restore();
      },

      lastTime: 0,
      loop(timestamp) {
        const dt = Math.min(0.05, (timestamp - this.lastTime) / 1000 || 0.016);
        this.lastTime = timestamp;

        V5.frame(dt);
        if (document.getElementById('modalOverlay').style.display !== 'flex' && !this.fullMapOpen && !MG.active && !Cine.open) {
          this.update(dt * Cine.scale());
        }
        this.render();
        requestAnimationFrame((t) => this.loop(t));
      }
    };

    /**
     * ============================================================================
     * 6. MODALS: 5-SHEET NANO BANANA 3 STUDIO + .JSON PACK + BUILDINGS + CAMPAIGN
     * ============================================================================
     */
