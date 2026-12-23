    /* ===== PERSONAJES (arte GPT v8.4, integrado en el motor propio) =====
       - Protagonistas: retrato, pose quieta y marcha de 8 fases (76 px, se dibujan a 38).
       - Peatones: un atlas de 17 identidades x (quieto + 4 pasos).
       Todo mira a la derecha (ángulo 0), igual que los sprites anteriores.
       Rendimiento: una drawImage por personaje, sin strings ni búsquedas por fotograma; la identidad
       del peatón se sortea una vez y se guarda en el propio objeto.
       Comparar con lo anterior: #legacyart en la dirección. Si una imagen no carga, se usa el render antiguo. */
    const CharArt = {
      on: !/(?:^|[#&])legacyart(?:$|[#&])/.test(location.hash),
      CELL: 76, SIZE: 38,
      crewIds: ['angel', 'merche', 'toni', 'paco'],
      crew: {},          // id -> { idle, walk, cycle }
      npc: null,         // atlas de peatones
      portraits: { angel: 'assets/characters/angel_portrait.webp', merche: 'assets/characters/merche_portrait.webp', toni: 'assets/characters/toni_portrait.webp', paco: 'assets/characters/paco_portrait.webp' },
      // filas del atlas de peatones por rol; 0 y 16 = abuela con y sin bolso
      rows: { civil: [1, 2, 3, 12, 13, 14, 15], police: [4, 5, 6, 7], rival: [8, 9, 10, 11], quinqui: [12, 13, 14, 15] },
      defTex: {},
      key0: { civil: 'char_civil_0', police: 'char_police_0', rival: 'char_rival_0', quinqui: 'char_quinqui_0' },        // char_<rol>_0 por defecto, para respetar las importaciones NB3 del jugador
      ok(im) { return !!(im && im.complete && im.naturalWidth); },
      load(src) { const im = warmDecode(new Image()); im.decoding = 'async'; im.src = src; if (window.Entrada && Entrada.rec) Entrada.rec.push(im); return im; },
      init() {
        const cyc = { angel: 72, merche: 68, toni: 78, paco: 74 };
        this.crewIds.forEach(id => { this.crew[id] = { idle: this.load(`assets/characters/${id}_idle.webp`), walk: this.load(`assets/characters/${id}_walk.webp`), cycle: cyc[id] }; });
        this.npc = this.load('assets/npc/street_atlas.webp');
      },
      captureDefaults() { for (const r in this.key0) this.defTex[r] = SpriteAtlas.tex[this.key0[r]]; },
      smoothAngle(o) {
        const a = Number.isFinite(o.angle) ? o.angle : 0, prev = Number.isFinite(o.ra) ? o.ra : a, d = a - prev;
        o.ra = prev + Math.atan2(Math.sin(d), Math.cos(d)) * 0.28; return o.ra;
      },
      // ===== Pack 13C: protagonistas en 2.5D (8 direcciones, sin rotar el cuerpo), solo con #ciudad25d =====
      // Celda 96x128, pie en (48,110). Se carga solo el personaje que se está usando (≈0,6 MB), y solo en el modo.
      SC25: 0.5,
      c25: {},
      atlas25(id) {
        let a = this.c25[id];
        if (!a) { a = this.c25[id] = {}; ['idle', 'walk', 'run', 'combat'].forEach(k => { a[k] = this.load(`assets/characters25/${id}/${id}_${k}_8dir.webp`); }); }
        return a;
      },
      // Arma en la mano derecha, sin girar con el mundo: posición de la mano por dirección (px de la celda respecto al pie)
      // y orientación hacia donde mira. Con puños no se dibuja nada.
      HAND: [[1, -40], [-16, -46], [-13, -47], [-12, -47], [0, -40], [10, -47], [14, -48], [12, -49]],
      WPN: [['item_chain', 20], ['item_navaja', 15], ['item_shotgun', 23], ['item_molotov', 12]],
      // Cadena dibujada eslabón a eslabón: cuelga de la mano y se balancea; al golpear, latigazo hacia donde mira
      chain25(ctx, o, d, hx, hy) {
        const cd = o.attackCd || 0, sw = Math.min(1, cd / 0.38), dirX = d >= 3 && d <= 5 ? -1 : (d === 2 || d === 6 ? 0.35 : 1);
        const t0 = Date.now() / 420, L = 20, N = 9;
        const a = Math.PI / 2 - sw * (Math.PI / 2) * (dirX >= 0 ? 1 : -1) + Math.sin(t0) * 0.12;   // ángulo desde la vertical
        ctx.save(); ctx.lineWidth = 1.1;
        for (let i = 1; i <= N; i++) {
          const f = i / N, bend = (1 - sw) * f * f * 0.5 * dirX;
          const x = hx + Math.cos(a) * L * f * (dirX || 1) * (sw ? 1 : 0.25) + bend * 6, y = hy + Math.sin(a) * L * f;
          ctx.strokeStyle = i % 2 ? '#9ca3af' : '#6b7280';
          ctx.beginPath(); ctx.ellipse(x, y, i % 2 ? 1.7 : 1.1, i % 2 ? 1.1 : 1.7, 0, 0, 7); ctx.stroke();
        }
        ctx.restore();
      },
      weapon25(ctx, o, d, gx, gy, S) {
        const wi = o.weaponIdx || 0;
        if (wi === 0 && !(o.inv && o.inv.cadena)) return;
        if (wi === 0) { this.chain25(ctx, o, d, gx + this.HAND[d][0] * S, gy + this.HAND[d][1] * S); return; }
        const it = SpriteAtlas.tex[this.WPN[wi][0]]; if (!it || !it.lw) return;
        const len = this.WPN[wi][1], k = len / Math.max(it.lw, it.lh), w = it.lw * k, h = it.lh * k;
        const hx = gx + this.HAND[d][0] * S, hy = gy + this.HAND[d][1] * S;
        const left = d >= 3 && d <= 5, front = d === 2 || d === 6;        // hacia dónde apunta en pantalla
        const cd = o.attackCd || 0, sw = wi < 2 ? Math.min(1, cd / 0.38) : 0, rec = wi === 2 ? Math.min(1, cd / 0.3) * 3 : 0;
        ctx.save(); ctx.translate(hx, hy);
        if (left) ctx.scale(-1, 1);
        let rot;
        if (wi === 0) rot = 1.25 - sw * 1.6 + Math.sin(Date.now() / 260) * 0.08;   // cadena colgando de la mano; al golpear, latigazo hacia delante
        else if (wi === 1) rot = (front ? 1.1 : 0.35) - sw * 0.9;                   // navaja hacia delante y abajo
        else if (wi === 2) rot = front ? 1.0 : 0.12;                                // escopeta casi horizontal
        else rot = -1.2;                                                            // botella de pie
        ctx.rotate(rot);
        ctx.drawImage(it, -w * 0.12 - rec, -h / 2, w, h);
        ctx.restore();
      },
      drawCrew25(ctx, id, o, after) {
        if (typeof City25 === 'undefined' || !City25.on) return false;
        const a = this.atlas25(id); if (!this.ok(a.idle)) return false;
        // movimiento: la cadencia sale de la distancia recorrida (contra una pared no patina)
        const lx = o._cx25, ly = o._cy25; o._cx25 = o.x; o._cy25 = o.y;
        const dist = lx === undefined ? 0 : Math.hypot(o.x - lx, o.y - ly);
        const moving = dist > 0.05 && dist < 30;
        const sp = Number.isFinite(o.vx) ? Math.hypot(o.vx, o.vy || 0) : dist * 60;
        const run = moving && sp > 100 && this.ok(a.run);
        const cyc = run ? 72 : 46;
        o._st25 = moving ? ((o._st25 || 0) + dist) % cyc : 0;
        // dirección con histéresis (no tiembla en las diagonales)
        const ang = Number.isFinite(o.angle) ? o.angle : 0, d = this.dir8(o);
        // golpe: el clip de combate sigue al enfriamiento del ataque (solo visual)
        const cd = o.attackCd || 0; if (cd > (o._cdp25 || 0) + 0.01) o._cd025 = cd; o._cdp25 = cd;
        let im = a.idle, col = 0;
        if (cd > 0 && o._cd025 && this.ok(a.combat)) { im = a.combat; col = Math.min(3, ((1 - cd / o._cd025) * 4) | 0); }
        else if (moving && (run || this.ok(a.walk))) { im = run ? a.run : a.walk; col = ((o._st25 * 6 / cyc) | 0) % 6; }
        const S = this.SC25, gx = o.x, gy = o.y + 5;
        const back = d >= 4;                                   // de espaldas o de perfil izquierdo: la mano derecha queda detrás del cuerpo
        if (back && after) this.weapon25(ctx, o, d, gx, gy, S);
        ctx.drawImage(im, col * 96, d * 128, 96, 128, gx - 48 * S, gy - 110 * S, 96 * S, 128 * S);
        if (!back && after) this.weapon25(ctx, o, d, gx, gy, S);
        return true;
      },
      // Protagonista. La zancada avanza con la distancia recorrida: contra una pared no "patina".
      drawCrew(ctx, id, o, after) {
        if (this.drawCrew25(ctx, id, o, after)) return true;
        const c = this.on && this.crew[id]; if (!c || !this.ok(c.idle)) return false;
        const lx = o._cx, ly = o._cy; o._cx = o.x; o._cy = o.y;
        const dist = lx === undefined ? 0 : Math.hypot(o.x - lx, o.y - ly);
        const moving = dist > 0.05 && dist < 30;
        o._stride = moving ? ((o._stride || 0) + dist) % c.cycle : 0;
        const S = this.SIZE, h = S / 2;
        ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(this.smoothAngle(o));
        if (moving && this.ok(c.walk)) ctx.drawImage(c.walk, ((o._stride * 8 / c.cycle) | 0) * this.CELL, 0, this.CELL, this.CELL, -h, -h, S, S);
        else ctx.drawImage(c.idle, -h, -h, S, S);
        if (after) after(ctx, S, S);
        ctx.restore(); return true;
      },
      // Peatón anónimo. Devuelve false para personajes con nombre o arte NB3 importado.
      drawNPC(ctx, o, moving, role) {
        if (o.bb === 'rival' && this.on && this.drawStory(ctx, 'rival', o.x, o.y, o, moving)) return true;      // el lugarteniente rival, con su dibujo propio
        if (!this.on || !this.ok(this.npc) || o.crew || o.hunter || o.golpeGuard || (o.bb && o.bb !== 'rival')) return false;
        let row;
        if (o.abuela) { row = o.bag === false ? 16 : 0; if (row === 16 && this.drawStory(ctx, 'abuela_sin_bolso', o.x, o.y, o, moving)) return true; }
        else {
          const fam = this.rows[role]; if (!fam || SpriteAtlas.tex[this.key0[role]] !== this.defTex[role]) return false;
          if (o._nrRole !== role) { o._nrRole = role; o._nr = fam[(Math.random() * fam.length) | 0]; }
          row = o._nr;
        }
        const col = moving ? 1 + ((((o.walkPhase || 0) * 1.528) | 0) & 3) : 0, h = this.SIZE / 2;
        if (row < 16 && this.drawNPC25(ctx, o, row, col)) return true;
        ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(this.smoothAngle(o));
        ctx.drawImage(this.npc, col * this.CELL, row * this.CELL, this.CELL, this.CELL, -h, -h, this.SIZE, this.SIZE);
        ctx.restore(); return true;
      },
      // ===== Pack 14: peatones 2.5D (misma fila que el atlas antiguo), solo con #ciudad25d =====
      // Atlas 320x768: 5 columnas (0 quieto, 1-4 paso) x 8 direcciones; celda 64x96, pie (32,84). Cada atlas se pide al verlo por primera vez.
      NPC25: ['abuela', 'obrero', 'joven', 'vecino', 'nacional_1', 'nacional_2', 'urbana_1', 'urbana_2', 'rival_rojo', 'rival_negro', 'rival_cuadros', 'rival_vaquero', 'mecanico', 'vecina', 'comerciante', 'quinqui_joven'],
      npc25: [],
      dir8(o) {
        const ang = Number.isFinite(o.angle) ? o.angle : 0, t = ((ang / (Math.PI / 4)) % 8 + 8) % 8;
        let d = o._d25;
        if (d === undefined) d = Math.round(t) % 8;
        else { const df = ((t - d + 4) % 8 + 8) % 8 - 4; if (Math.abs(df) > 0.63) d = Math.round(t) % 8; }
        return (o._d25 = d);
      },
      drawNPC25(ctx, o, row, col) {
        if (typeof City25 === 'undefined' || !City25.on) return false;
        let im = this.npc25[row];
        if (!im) im = this.npc25[row] = this.load(`assets/npc25d/${this.NPC25[row]}_8dir.webp`);
        if (!this.ok(im)) return false;
        const S = 0.52, d = this.dir8(o);
        ctx.drawImage(im, col * 64, d * 96, 64, 96, o.x - 32 * S, o.y + 5 - 84 * S, 64 * S, 96 * S);
        return true;
      },
      // ===== Pack 15B: personajes de historia, una pose quieta mirando al sureste (64x96, pie 32,84) =====
      // Solo quietos y con #ciudad25d; si se mueven o miran a otro lado se usa el dibujo anterior.
      story: {},
      // Pack 23B: los mismos personajes en 8 direcciones (quieto) + andar generado a partir de esos dibujos.
      // o = objeto con angle (y posición si se mueve); sin o, pose quieta mirando al sureste.
      story8: {},
      SE23: { cazador: 1, vigilante: 1, rival: 1, abuela_sin_bolso: 1 },
      drawStory(ctx, key, x, y, o, moving) {
        if (typeof City25 === 'undefined' || !City25.on) return false;
        const S = 0.52;
        let A = this.story8[key];
        if (!A && this.SE23[key]) A = this.story8[key] = { idle: this.load(`assets/character25d/${key}_idle_8dir.webp`), walk: this.load(`assets/character25d/${key}_walk_8dir.webp`) };   // pack 23D (+ andar generado)
        if (!A) A = this.story8[key] = { idle: this.load(`assets/story25d/story_${key}_idle_8dir.webp`), walk: this.load(`assets/story25d/story_${key}_walk_8dir.webp`) };
        if (this.ok(A.idle)) {
          let im = A.idle, col = 0, d = o ? this.dir8(o) : 1;
          if (o && moving && this.ok(A.walk)) {
            const lx = o._sx, ly = o._sy; o._sx = x; o._sy = y;
            const dist = lx === undefined ? 0 : Math.hypot(x - lx, y - ly);
            o._ss = ((o._ss || 0) + (dist > 0.05 && dist < 30 ? dist : 1.2)) % 42;
            im = A.walk; col = ((o._ss * 6 / 42) | 0) % 6;
          }
          ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(x + 2, y + 5, 10, 4, 0, 0, 7); ctx.fill();
          ctx.drawImage(im, col * 64, d * 96, 64, 96, x - 32 * S, y + 5 - 84 * S, 64 * S, 96 * S);
          return true;
        }
        if (moving) return false;
        let im = this.story[key];
        if (!im) im = this.story[key] = this.load(this.SE23[key] ? `assets/character25d/${key}_idle_SE.webp` : `assets/story25d/story_${key}_idle_SE.webp`);
        if (!this.ok(im)) return false;
        ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(x + 2, y + 5, 10, 4, 0, 0, 7); ctx.fill();
        ctx.drawImage(im, x - 32 * S, y + 5 - 84 * S, 64 * S, 96 * S);
        return true;
      },
      crewIdOf(charIdx) { const p = PROTAGONISTS[charIdx]; return p ? p.id : 'angel'; }
    };
    CharArt.init();
