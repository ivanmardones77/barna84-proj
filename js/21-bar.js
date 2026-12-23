/* ===== BAR EL CHATO: centro neurálgico de la banda =====
   Clientela viva (se mueve, bebe, baila, se sienta), peleas de bar, emborracharse, eventos (soplón, rival, deudor, partido)
   y la banda sentada en su mesa: fichar, curar y ver objetivos desde aquí.
   Todo se engancha envolviendo Interior (11-v7) sin tocar su código. Solo actúa en el interior 'corrupt_bar'.
   - Interior.defs()  -> añade MESA DE LA BANDA y TABLÓN, cambia la barra por una carta de bebidas.
   - Interior.hot()   -> personas con las que se puede interactuar (separar, apostar, cobrar, escuchar).
   - CharArt.drawCrew -> dibuja a la gente ordenada en profundidad con el jugador.
   Ajustes rápidos: Bar.off = true desactiva el módulo (el bar vuelve a ser el de antes). */
(function () {
  'use strict';
  const BAR = 'corrupt_bar', W = 560, H = 330;
  const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[(Math.random() * a.length) | 0];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const NOMBRES = ['EL BIGOTES', 'EL TUERTO', 'PACO EL BARBAS', 'EL GORDO', 'LA FRANCISCA', 'EL MANCO', 'EL CHAPAS', 'LA PEPA'];
  const CHARLA = ['"Aquí se bebe bien y se pregunta poco."', '"¿Has visto el 127 del Chato? Lo han tuneado."', '"Dicen que en Bellvitge pagan mejor."', '"Invita a una ronda y verás qué amigos tienes."', '"Los grises no entran aquí. Casi nunca."', '"El Vargas ese… ni me mires, ni lo mires."', '"Esta gramola lleva rumbas desde el 79."', '"Yo no he visto nada. Ni quiero."'];
  const FRASES = { rubio: ['Esta noche toca farmacia, jefe.', 'Ya tengo el cargador lleno.'], toni: ['Dame un coche y te saco de cualquier lío.', 'Otra caña y reparo hasta el 127.'], mudo: ['…', '(gruñe y levanta el vaso)'] };
  const SEATS = { rubio: [262, 124], toni: [338, 124], mudo: [300, 206] };
  const SPOTS = {
    barra: [52, 88, 124, 160, 196, 232, 268, 304].map(x => [x, 90]),
    mesa: [[100, 150], [212, 160], [110, 244], [210, 240], [160, 266]],
    baile: [[390, 252], [430, 272], [470, 252], [410, 218], [450, 226]],
    tragap: [[490, 266], [522, 266]],
    charla: [[400, 150], [382, 196], [520, 150], [440, 150]]
  };
  const STATE = () => (typeof Game !== 'undefined' ? Game : null);

  const Bar = {
    off: false, on: false, alc: 0, t: 0, crowd: [], mem: {}, fx: [], brawl: null, ev: null, nextBrawl: 30, nextEv: 40, enterT: 0, talkT: 8, ally: 0,
    // ---------- utilidades ----------
    label() { const a = this.alc; return a < 12 ? 'sereno' : a < 40 ? 'contento' : a < 65 ? 'valiente' : 'borracho'; },
    say(x, y, txt, col, ttl) { this.fx.push({ x, y, txt, col: col || '#fff', t: 0, ttl: ttl || 1.4, up: 18 }); if (this.fx.length > 24) this.fx.shift(); },
    modalOpen() { const e = document.getElementById('modalOverlay'); return !!(e && e.style.display === 'flex'); },
    pay(n) { const P = Game.player; if (P.pelas < n) { showToast(`Te faltan ${n - P.pelas} PTA`); return false; } P.pelas -= n; try { AudioEngine.playCash(); } catch (e) { } Game.updateHud(); return true; },
    heal(n) { const P = Game.player; P.hp = Math.min(P.maxHp, P.hp + n); },
    allies() { const out = []; if (typeof Banda === 'undefined') return out; for (const id in Banda.DEF) { const c = Banda.m[id]; if (c && !(c.down > 0)) out.push(id); } return out; },
    shake(n) { this.shk = Math.max(this.shk || 0, n); },
    shakeTick(dt) { if (!(this.shk > 0)) return; this.shk = Math.max(0, this.shk - dt * 30); const c = Game.canvas; if (c) c.style.translate = this.shk > 0.15 ? `${(rnd(-1, 1) * this.shk).toFixed(1)}px ${(rnd(-1, 1) * this.shk * 0.6).toFixed(1)}px` : ''; },
    thud() { try { AudioEngine.playOneShot(rnd(90, 150), 'square', 0.07, 0.03, 60); } catch (e) { } },

    // ---------- ciclo de vida ----------
    start() {
      this.on = true; this.t = 0; this.crowd = []; this.fx = []; this.brawl = null; this.ev = null; this.mem = {};
      this.nextBrawl = rnd(22, 38); this.nextEv = rnd(30, 55); this.enterT = 2; this.talkT = rnd(6, 12);
      const n = 7;
      for (let i = 0; i < n; i++) { const c = this.mk(); const k = ['barra', 'barra', 'barra', 'mesa', 'mesa', 'baile', 'charla'][i % 7], s = pick(SPOTS[k]); c.x = s[0] + rnd(-6, 6); c.y = s[1] + rnd(-4, 4); c.spot = k; c.wait = rnd(1, 6); this.crowd.push(c); }
      this.syncMembers();
      try { if (Fama.stars() >= 2 && Date.now() > this.vcd && Math.random() < 0.3) setTimeout(() => this.vargasReta(), 6000); } catch (e) { }
    },
    stop() {
      this.on = false; this.brawl = null; this.ev = null; this.crowd = []; this.fx = []; this.mem = {};
      try { Game.canvas.style.filter = ''; Game.canvas.style.transform = ''; Game.canvas.style.translate = ''; } catch (e) { }
    },
    mk() {
      return { kind: 'cl', x: 280, y: 296, angle: -Math.PI / 2, walkPhase: 0, role: pick(['civil', 'quinqui', 'civil', 'quinqui']), al: rnd(0, 35), tx: 280, ty: 280, wait: 2, st: 'walk', spot: '', sp: rnd(34, 46), down: 0, fhp: 0, ph: rnd(0, 6), name: pick(NOMBRES), mv: false };
    },
    syncMembers() {
      if (typeof Banda === 'undefined') return;
      const ids = this.allies();
      for (const id of Object.keys(SEATS)) {
        if (ids.includes(id)) { if (!this.mem[id]) { const s = SEATS[id]; this.mem[id] = { kind: 'mem', story: id, x: s[0], y: s[1], angle: Math.PI / 2, walkPhase: 0, say: rnd(8, 18) }; } }
        else delete this.mem[id];
      }
    },

    // ---------- movimiento ----------
    moveTo(n, tx, ty, dt, sp) {
      const dx = tx - n.x, dy = ty - n.y, d = Math.hypot(dx, dy); if (d < 2.5) { n.mv = false; return true; }
      const step = Math.min(d, (sp || n.sp) * dt), ux = dx / d, uy = dy / d, nx = n.x + ux * step, ny = n.y + uy * step, I = Interior;
      let moved = false;
      if (!I.solid(nx, ny, 6)) { n.x = nx; n.y = ny; moved = true; }
      else if (!I.solid(nx, n.y, 6)) { n.x = nx; moved = true; }
      else if (!I.solid(n.x, ny, 6)) { n.y = ny; moved = true; }
      n.angle = Math.atan2(uy, ux); n.mv = moved; if (moved) n.walkPhase += dt * 7;
      if (!moved) { n.stuck = (n.stuck || 0) + dt; if (n.stuck > 0.8) { n.stuck = 0; return true; } } else n.stuck = 0;
      return false;
    },
    newSpot(n) {
      const music = Interior.music, r = Math.random(); let k;
      if (r < 0.38) k = 'barra'; else if (r < 0.58) k = 'mesa'; else if (r < 0.82) k = music ? 'baile' : 'charla'; else if (r < 0.9) k = 'tragap'; else k = 'charla';
      const s = pick(SPOTS[k]); n.tx = s[0] + rnd(-8, 8); n.ty = s[1] + rnd(-6, 6); n.spot = k; n.st = 'walk';
    },

    // ---------- bucle ----------
    tick(dt) {
      if (this.modalOpen()) return;
      const G = Game, P = G.player, p = Interior.P; this.t += dt;
      // efectos del alcohol sobre el jugador
      if (this.alc > 0) this.alc = Math.max(0, this.alc - dt * 0.3);
      if (this.alc > 40) {
        const k = (this.alc - 40) / 60, nx = p.x + Math.sin(this.t * 1.9) * k * 34 * dt, ny = p.y + Math.cos(this.t * 1.3) * k * 20 * dt;
        if (!Interior.solid(nx, p.y, 9)) p.x = nx; if (!Interior.solid(p.x, ny, 9)) p.y = ny;
      }
      if (this.alc >= 100) { this.passOut(); return; }
      this.screenFx(); this.shakeTick(dt);
      // fx
      this.fx = this.fx.filter(f => (f.t += dt) < f.ttl);
      // miembros de la banda
      this.syncMembers();
      for (const id in this.mem) {
        const m = this.mem[id]; m.angle = Math.atan2(p.y - m.y, p.x - m.x);
        m.say -= dt; if (m.say <= 0) { m.say = rnd(14, 26); if (!this.brawl) this.say(m.x, m.y - 40, pick(FRASES[id]), '#fde68a', 2.2); }
      }
      // gente
      this.enterT -= dt; if (this.crowd.length < 8 && this.enterT <= 0 && !this.brawl) { this.enterT = rnd(8, 16); const c = this.mk(); this.newSpot(c); this.crowd.push(c); }
      for (const n of this.crowd) this.actor(n, dt);
      this.crowd = this.crowd.filter(n => !(n.st === 'leave' && n.y > 312));
      // peleas y eventos
      if (this.brawl) this.brawlTick(dt);
      else {
        this.nextBrawl -= dt; if (this.nextBrawl <= 0) { if (this.crowd.filter(n => n.kind === 'cl' && (n.st === 'idle' || n.st === 'walk')).length >= 3) this.pairFight(); else this.nextBrawl = 10; }
      }
      this.evTick(dt);
    },
    actor(n, dt) {
      if (n.reta) { const p = Interior.P, d = Math.hypot(p.x - n.x, p.y - n.y); if (d > 30) { this.moveTo(n, p.x, p.y, dt, 50); return; } n.mv = false; n.angle = Math.atan2(p.y - n.y, p.x - n.x); if (!this.modalOpen()) { n.reta = 0; this.retoModal(n); } return; }
      if (n.down > 0) { n.down -= dt; if (n.down <= 0) { n.st = 'leave'; n.tx = 280; n.ty = 322; n.fhp = 0; } return; }
      if (n.st === 'fight' || n.st === 'chase') return;
      if (n.st === 'leave') { this.moveTo(n, 280, 322, dt, n.sp * 1.1); return; }
      if (n.watch) { const b = this.brawl; if (b) { const mx = b.a.x, my = b.a.y; n.angle = Math.atan2(my - n.y, mx - n.x); n.mv = false; if (n.wx !== undefined && Math.hypot(n.wx - n.x, n.wy - n.y) > 4) this.moveTo(n, n.wx, n.wy, dt, 50); } else { n.watch = false; n.st = 'idle'; n.wait = rnd(1, 3); } return; }
      if (n.special) { if (n.st === 'walk') { if (this.moveTo(n, n.tx, n.ty, dt)) { n.st = 'idle'; n.mv = false; } } else { n.mv = false; if (n.until !== undefined) { n.until -= dt; if (n.until <= 0) { n.st = 'leave'; n.special = null; } } } return; }
      if (n.st === 'walk') { if (this.moveTo(n, n.tx, n.ty, dt)) { n.st = 'idle'; n.wait = rnd(4, 9); n.mv = false; if (n.spot === 'barra') n.angle = -Math.PI / 2; } }
      else {
        n.mv = false; n.wait -= dt;
        if (n.spot === 'barra') { n.al = Math.min(100, n.al + dt * 0.9); if (Math.random() < dt * 0.15) this.say(n.x, n.y - 38, pick(['🍺', '🥃', '¡Salud!']), '#fde68a', 1.1); }
        if (n.spot === 'baile' && Interior.music) { n.dance = true; n.angle += Math.sin(this.t * 3 + n.ph) * 0.05; } else n.dance = false;
        if (n.wait <= 0) this.newSpot(n);
      }
    },

    // ---------- peleas ----------
    pairFight() {
      if (window.Lucha && Math.random() < 0.35) { const d = this.crowd.filter(n => n.kind === 'cl' && !n.special && n.st === 'idle' && n.al > 45).sort((a, b) => b.al - a.al)[0]; if (d) { d.reta = 1; d.st = 'walk'; this.say(d.x, d.y - 40, '¿Y TÚ QUÉ MIRAS?', '#f87171', 1.8); showToast(`💢 ${d.name} va borracho y viene a por ti…`); this.nextBrawl = rnd(50, 90); return; } }
      const c = this.crowd.filter(n => n.kind === 'cl' && !n.special && (n.st === 'idle' || n.st === 'walk') && !n.watch).sort((a, b) => b.al - a.al);
      if (c.length < 2) { this.nextBrawl = 15; return; }
      const a = c[0]; let b = null, bd = 1e9; for (const o of c) { if (o === a) continue; const d = Math.hypot(o.x - a.x, o.y - a.y); if (d < bd) { bd = d; b = o; } }
      this.startBrawl(a, b, false);
    },
    startBrawl(a, b, solo) {
      a.st = 'fight'; a.fhp = solo ? (a.hpMax || 40) : 40; a.dance = false;
      if (b) { b.st = 'fight'; b.fhp = 40; b.dance = false; }
      const B0 = this.brawl = { a, b, solo: !!solo, t: 0, hit: 0, pIn: !!solo, pHit: 0, bet: null, hurt: 0, ally: 0 };
      const mx = b ? (a.x + b.x) / 2 : a.x, my = b ? (a.y + b.y) / 2 : a.y;
      this.say(mx, my - 44, solo ? '¡¡TE VOY A…!!' : '¡¡BRONCA!!', '#f87171', 1.8);
      if (!solo) { showToast('🥊 ¡Bronca en el bar! Puedes separarlos, apostar o meterte'); setTimeout(() => { if (this.brawl === B0 && !this.modalOpen() && !(window.Lucha && Lucha.on)) this.brawlMenu(); }, 900); for (const n of this.crowd) { if (n === a || n === b || n.st === 'leave' || n.special) continue; n.watch = true; const ang = rnd(0, 6.28), r = rnd(46, 66); n.wx = clamp(mx + Math.cos(ang) * r, 30, W - 30); n.wy = clamp(my + Math.sin(ang) * r, 100, H - 40); } }
    },
    brawlTick(dt) {
      const B = this.brawl, G = Game, P = G.player, p = Interior.P, a = B.a, b = B.b; B.t += dt;
      if (B.frz > 0) { B.frz -= dt; return; }   // parada de imagen al impactar
      // los luchadores se acercan
      if (b) { if (Math.hypot(a.x - b.x, a.y - b.y) > 22) { this.moveTo(a, b.x, b.y, dt, 55); this.moveTo(b, a.x, a.y, dt, 55); } else { a.mv = b.mv = false; a.angle = Math.atan2(b.y - a.y, b.x - a.x); b.angle = a.angle + Math.PI; } }
      if (B.solo) { if (B.wind > 0 || B.stun > 0) a.mv = false; else if (Math.hypot(a.x - p.x, a.y - p.y) > 24) this.moveTo(a, p.x, p.y, dt, 58); else { a.mv = false; a.angle = Math.atan2(p.y - a.y, p.x - a.x); } }
      B.hit -= dt;
      if (B.hit <= 0 && !B.solo && b) { B.hit = rnd(0.45, 0.8); const v = Math.random() < 0.5 ? a : b, w = v === a ? b : a; w.fhp -= rnd(2, 4.2); this.say((a.x + b.x) / 2 + rnd(-8, 8), (a.y + b.y) / 2 - 30, pick(['¡PAM!', '¡ZAS!', '💢', '¡TOMA!']), '#fde68a', 0.8); this.thud(); }
      if (B.pIn) {
        const tgt = a; B.hurt -= dt;
        B.stun = Math.max(0, (B.stun || 0) - dt); const dist = Math.hypot(tgt.x - p.x, tgt.y - p.y);
        if (!B.items) { B.items = []; for (let i = 0; i < 2; i++) for (let t = 0; t < 12; t++) { const x = p.x + rnd(-80, 80), y = p.y + rnd(-45, 45); if (!Interior.solid(x, y, 8) && x > 30 && x < W - 30 && y > 100 && y < H - 30) { B.items.push({ k: i ? 'taburete' : 'botella', x, y }); break; } } }
        if (!B.w) for (let i = 0; i < B.items.length; i++) { const it = B.items[i]; if (Math.hypot(it.x - p.x, it.y - p.y) < 18) { B.w = { k: it.k }; B.items.splice(i, 1); this.say(p.x, p.y - 42, it.k === 'botella' ? '🍾 ¡BOTELLA!' : '🪑 ¡TABURETE!', '#fde68a', 1); this.thud(); break; } }
        if (B.wind > 0) {   // el rival arma el golpe: si te apartas, falla y se queda vendido
          B.wind -= dt;
          if (B.wind <= 0) {
            if ((B.stun || 0) <= 0 && dist < 40) { B.hurt = rnd(0.9, 1.3); const d = rnd(3, 6) * (this.alc >= 40 && this.alc < 65 ? 0.7 : 1); P.hp -= d; this.say(p.x, p.y - 40, '-' + Math.round(d), '#f87171', 0.8); this.thud(); this.shake(4); B.frz = 0.06; G.updateHud(); }
            else { this.say(tgt.x, tgt.y - 36, '¡FALLÓ!', '#86efac', 0.8); B.hurt = rnd(0.7, 1); B.stun = 0.7; }
          }
        } else if (B.hurt <= 0 && (B.stun || 0) <= 0 && dist < 44) { B.wind = 0.45; this.say(tgt.x, tgt.y - 42, '❗', '#ef4444', 0.55); try { AudioEngine.playOneShot(700, 'triangle', 0.08, 0.03, 1000); } catch (e) { } }
        const al = this.allies().length; if (al) { B.ally += dt; if (B.ally > 0.5) { B.ally = 0; tgt.fhp -= 2.2 * al; this.say(tgt.x + rnd(-10, 10), tgt.y - 34, pick(['¡PAM!', '¡ZAS!']), '#86efac', 0.7); } }
        if (P.hp <= 18) { this.knockout(); return; }
      }
      const loser = a.fhp <= 0 ? a : (b && b.fhp <= 0 ? b : null);
      if (loser) this.endBrawl(loser);
    },
    hit() {
      const B = this.brawl, p = Interior.P, G = Game; if (!B || !B.pIn) return;
      if (Interior.t - (B.pHit || 0) < 0.26) return; B.pHit = Interior.t;
      const tgt = B.a; p.angle = Math.atan2(tgt.y - p.y, tgt.x - p.x);
      if (Math.hypot(tgt.x - p.x, tgt.y - p.y) > 40) { this.say(p.x, p.y - 36, 'acércate', '#a8a29e', 0.7); return; }
      if (this.alc >= 65 && Math.random() < 0.4) { this.say(p.x, p.y - 36, '¡ups!', '#fbbf24', 0.8); return; }
      let d = rnd(7, 11) * (this.alc >= 40 && this.alc < 65 ? 1.3 : 1);
      B.pc = (Interior.t - (B.pLast || -9) < 0.9) ? (B.pc || 0) + 1 : 1; B.pLast = Interior.t;
      let txt = pick(['¡PUM!', '¡ZAS!', '¡TOMA!']), kb = 3, fin = false;
      if ((B.stun || 0) > 0) { d *= 1.3; txt = '¡CONTRAGOLPE!'; }
      if (B.w) { d *= B.w.k === 'taburete' ? 2.6 : 2; txt = B.w.k === 'taburete' ? '¡TABURETAZO!' : '¡BOTELLAZO!'; fin = true; this.say(tgt.x, tgt.y - 52, '💥', '#fde68a', 0.5); B.w = null; }
      else if (B.pc >= 3) { d *= 1.8; txt = '¡COMBO!'; fin = true; B.pc = 0; }
      tgt.fhp -= d; this.say(tgt.x, tgt.y - 34, txt, fin ? '#fbbf24' : '#fde68a', fin ? 0.9 : 0.7); this.thud();
      B.frz = fin ? 0.1 : 0.04; this.shake(fin ? 5 : 2); if (fin) { kb = 12; B.stun = 0.9; B.wind = 0; try { AudioEngine.playOneShot(70, 'sine', 0.18, 0.08, 40); } catch (e) { } }
      tgt.x += Math.cos(p.angle) * kb; tgt.y += Math.sin(p.angle) * kb; if (Interior.solid(tgt.x, tgt.y, 6)) { tgt.x -= Math.cos(p.angle) * kb; tgt.y -= Math.sin(p.angle) * kb; }
    },
    endBrawl(loser) {
      const B = this.brawl, P = Game.player, G = Game; this.brawl = null;
      const win = loser === B.a ? B.b : B.a;
      loser.st = 'lie'; loser.down = 6; loser.mv = false; if (win) { win.st = 'idle'; win.wait = rnd(2, 4); win.spot = ''; }
      this.crowd.forEach(n => { n.watch = false; if (n.st !== 'lie' && n.st !== 'leave' && n.st !== 'fight') n.st = 'idle', n.wait = rnd(1, 3); });
      this.nextBrawl = rnd(45, 95);
      if (B.solo) {
        const r = Math.round(B.rival ? rnd(160, 260) : rnd(40, 90)); P.pelas += r; Game.updateHud();
        if (typeof Fama !== 'undefined') Fama.add(B.rival ? 4 : 2, 'bar'); try { G.addScore(B.rival ? 300 : 120, 'BRONCA EN EL BAR', '#fbbf24'); } catch (e) { }
        showToast(`🥊 ¡Lo has dejado fuera de combate! Le sacas ${r} PTA del bolsillo`); this.say(Interior.P.x, Interior.P.y - 44, '¡K.O.!', '#fbbf24', 1.6);
        if (B.rival) { loser.special = null; }
      } else {
        showToast(`🥊 La bronca se acaba: gana ${win.name}`); this.say(win.x, win.y - 44, '¡GANA!', '#fbbf24', 1.4);
        if (B.bet) { if (B.bet.on === win) { const g = B.bet.n * 2; P.pelas += g; Game.updateHud(); try { AudioEngine.playCash(); } catch (e) { } showToast(`💰 ¡Has acertado! Cobras ${g} PTA`); } else showToast(`💸 Has perdido los ${B.bet.n} PTA de la apuesta`); }
      }
    },
    knockout() {
      const P = Game.player; this.brawl && this.brawl.a && (this.brawl.a.st = 'idle'); this.brawl = null; const lost = Math.min(P.pelas, 50); P.pelas -= lost; P.hp = Math.max(P.hp, 22); Game.updateHud();
      showToast(`😵 Te han dado una paliza y te sacan a la calle. Pierdes ${lost} PTA`); try { Cine.fade = 1.1; } catch (e) { }
      this.crowd.forEach(n => { n.watch = false; if (n.st === 'fight') n.st = 'idle'; }); Interior.leave();
    },
    passOut() {
      const P = Game.player, lost = Math.min(P.pelas, 60); P.pelas -= lost; P.hp = Math.max(5, P.hp - 10); this.alc = 40; Game.updateHud();
      showToast(`🥴 Te caes redondo. Despiertas en la calle sin ${lost} PTA y con un dolor de cabeza…`); try { Cine.fade = 1.4; } catch (e) { }
      Interior.leave();
    },
    screenFx() {
      const c = Game.canvas, a = this.alc; if (!c) return;
      if (a > 40) { const k = (a - 40) / 60; c.style.filter = `blur(${(k * 1.8).toFixed(2)}px) saturate(${(1 + k * 0.6).toFixed(2)})`; c.style.transform = `rotate(${(Math.sin(this.t * 1.6) * k * 1.4).toFixed(2)}deg) scale(${(1 + k * 0.03).toFixed(3)})`; }
      else if (c.style.filter) { c.style.filter = ''; c.style.transform = ''; }
    },

    // ---------- eventos ----------
    evTick(dt) {
      if (this.ev) {
        const e = this.ev; e.t += dt;
        if (e.type === 'partido') { if (!e.done && e.t > 14) { e.done = true; this.partidoFin(); } if (e.t > 18) this.ev = null; }
        else if (e.n && e.n.st === 'leave' && !this.crowd.includes(e.n)) this.ev = null;
        else if (e.n && !this.crowd.includes(e.n)) this.ev = null;
        else if (e.type === 'deudor' && e.n && !e.n.deudor) this.ev = null;
        return;
      }
      this.nextEv -= dt; if (this.nextEv > 0 || this.brawl) return;
      this.nextEv = rnd(45, 95);
      const r = Math.random();
      if (r < 0.3) this.evSoplon(); else if (r < 0.5) this.evRival(); else if (r < 0.75) this.evDeudor(); else this.evPartido();
    },
    special(key, role, tx, ty, until) { const n = this.mk(); n.special = key; n.story = key; n.sp = 40; n.tx = tx; n.ty = ty; n.st = 'walk'; n.until = until; n.name = key.toUpperCase(); this.crowd.push(n); return n; },
    evSoplon() {
      const n = this.special('soplon', 'civil', 470, 168, 45); this.ev = { type: 'soplon', n, t: 0 };
      showToast('👀 Entra El Soplón y busca con la mirada… ¿quién paga hoy por una pista?'); this.say(n.x, n.y - 40, '❕', '#fbbf24', 2);
    },
    evRival() {
      const n = this.special('rival', 'rival', 250, 112, 38); n.hpMax = 70; this.ev = { type: 'rival', n, t: 0 };
      showToast('💢 Un lugarteniente de la banda rival se ha plantado en la barra'); this.say(n.x, n.y - 40, '💢', '#f87171', 2);
    },
    evDeudor() {
      const c = this.crowd.filter(n => n.kind === 'cl' && !n.special && n.st !== 'leave' && n.st !== 'lie'); if (!c.length) return; const n = pick(c); n.deudor = true;
      this.ev = { type: 'deudor', n, t: 0 }; showToast(`💶 ${n.name} te debe pasta de hace meses. Está por ahí, tomando una caña como si nada`);
    },
    evPartido() {
      this.ev = { type: 'partido', t: 0 }; showToast('⚽ Hay partido en la tele del bar: ¡el Barça juega!');
      this.crowd.forEach((n, i) => { if (n.special || n.st === 'leave' || n.st === 'lie') return; n.tx = 110 + (i % 5) * 70 + rnd(-8, 8); n.ty = 126 + Math.floor(i / 5) * 24; n.spot = 'tele'; n.st = 'walk'; });
    },
    partidoFin() {
      this.crowd.forEach(n => { if (n.special) return; this.say(n.x, n.y - 38, pick(['¡GOOOL!', '⚽', '¡Vamos!']), '#fde68a', 1.6); });
      if (this.modalOpen()) return;
      openModal('⚽ QUINIELA DEL BAR', '<p style="margin:0">El Chato pasa la gorra: quinielas para el próximo partido. Barça-Madrid. <i>"Cincuenta pesetas y, si aciertas, cobras el doble."</i></p>',
        '<button class="btn-84 btn-green" onclick="Bar.quiniela(1)">🔵🔴 BARÇA (50 PTA)</button> <button class="btn-84 btn-amber" onclick="Bar.quiniela(2)">⚪ MADRID (50 PTA)</button> <button class="btn-84 btn-blue" onclick="closeModal()">Paso</button>');
    },
    quiniela(side) {
      if (!this.pay(50)) return; closeModal(); const win = Math.random() < 0.55 ? 1 : 2;
      if (side === win) { Game.player.pelas += 100; Game.updateHud(); showToast('⚽ ¡Aciertas! Cobras 100 PTA'); } else showToast('⚽ Has fallado. La casa se queda los 50 PTA');
    },

    // ---------- interacción ----------
    pseudo(n, icon, label, fn) { return ['npc', n.x - 14, n.y - 34, 28, 40, icon, label, fn]; },
    hotActor() {
      if (this.off || !this.on) return null;
      const p = Interior.P, B = this.brawl;
      if (B && B.pIn) { return this.pseudo(B.a, '🥊', 'PEGAR', () => this.hit()); }
      let best = null, bd = 40;
      const consider = (n, it) => { const d = Math.hypot(n.x - p.x, n.y - p.y); if (d < bd) { bd = d; best = it; } };
      if (B && !B.solo) { bd = 80; [B.a, B.b].forEach(n => consider(n, this.pseudo(n, '🥊', 'BRONCA', () => this.brawlMenu()))); if (best) return best; bd = 32; }
      for (const n of this.crowd) {
        if (n.st === 'leave' || n.st === 'lie' || n.st === 'fight') continue;
        if (n.special === 'soplon') consider(n, this.pseudo(n, '🕵️', 'ESCUCHAR 50 PTA', () => this.soplonTrato(n)));
        else if (n.special === 'rival') consider(n, this.pseudo(n, '💢', 'PLANTAR CARA', () => this.plantarCara(n)));
        else if (n.deudor) consider(n, this.pseudo(n, '💶', 'COBRAR DEUDA', () => this.cobrar(n)));
        else if (n.al > 60 && window.Lucha) consider(n, this.pseudo(n, '🥊', 'RETAR', () => this.duel(n, this.cDef(n), 'reto')));
        else consider(n, this.pseudo(n, '💬', 'CHARLAR', () => this.charlar(n)));
      }
      return best;
    },
    charlar(n) { const r = Math.random(); if (n.al > 70 && r < 0.4 && !this.brawl) { this.say(n.x, n.y - 38, '¿Qué miras?', '#f87171', 1.4); showToast('🍺 Va bastante bebido y te mira mal…'); return; } showToast('💬 ' + pick(CHARLA)); if (r > 0.9) { Game.player.pelas += 15; Game.updateHud(); showToast('💶 Te cuela 15 PTA "para la próxima".'); } },
    soplonTrato(n) {
      if (!this.pay(50)) return; const G = Game, names = [], blds = (G.buildings || []).filter(b => b.name && ['pharmacy', 'bank', 'market', 'tienda'].includes(b.type));
      const hot = blds.filter(b => (b.cooldown || 0) > 0);
      if (hot.length) { const b = pick(hot); b.cooldown = 0; showToast(`🕵️ "${b.name} ha cambiado de turno: hoy no hay nadie vigilando." (se reabre al momento)`); }
      else if (blds.length) { const b = pick(blds); showToast(`🕵️ "Si buscas dinero fácil, mira en ${b.name}. A estas horas, nadie."`); } else showToast('🕵️ "Hoy no tengo nada. Vuelve mañana."');
      n.st = 'leave'; n.special = null; this.ev = null;
    },
    plantarCara(n) { n.special = 'rival'; n.rivalFight = true; this.ev = null; n.watch = false; n.spot = ''; if (window.Lucha) return this.duel(n, Lucha.defFromPed({ role: 'rival_lt' }, { name: 'LUGARTENIENTE RIVAL' }), 'rival'); this.startBrawl(n, null, true); this.brawl.rival = true; },
    cobrar(n) {
      n.deudor = false; this.ev = null;
      if (Math.random() < 0.55) { const r = Math.round(rnd(60, 130)); Game.player.pelas += r; Game.updateHud(); showToast(`💶 ${n.name} suelta la pasta a regañadientes: +${r} PTA`); try { AudioEngine.playCash(); } catch (e) { } }
      else { showToast(`🥊 ${n.name} se niega y levanta los puños…`); if (window.Lucha) return this.duel(n, this.cDef(n), 'deuda'); n.hpMax = 30; this.startBrawl(n, null, true); }
    },
    brawlMenu() {
      const B = this.brawl; if (!B || B.solo || this.modalOpen()) return;
      const A = B.a.name, Bn = B.b.name; const al = this.allies().length;
      openModal('🥊 BRONCA EN EL BAR', `<p style="margin:0">${A} y ${Bn} se están dando de lo lindo. ${al ? 'Tu banda está lista para echarte una mano.' : 'Estás solo en esto.'}</p>`,
        `<button class="btn-84 btn-green" onclick="Bar.separar()">✋ SEPARARLOS</button> <button class="btn-84 btn-amber" onclick="Bar.meterse()">🥊 METERSE</button> ` +
        `<button class="btn-84" onclick="Bar.apostar(1)">💰 40 PTA por ${A}</button> <button class="btn-84" onclick="Bar.apostar(2)">💰 40 PTA por ${Bn}</button> <button class="btn-84 btn-blue" onclick="closeModal()">Mirar</button>`);
    },
    separar() {
      closeModal(); const B = this.brawl; if (!B) return; const P = Game.player;
      const ok = Math.random() < clamp(0.55 + this.allies().length * 0.1 - this.alc * 0.003, 0.2, 0.9);
      if (ok) { B.a.st = B.b.st = 'idle'; B.a.wait = B.b.wait = 2; this.brawl = null; this.crowd.forEach(n => { n.watch = false; if (n.st === 'idle') n.wait = rnd(1, 3); }); this.nextBrawl = rnd(60, 110); const r = 30; P.pelas += r; Game.updateHud(); if (typeof Fama !== 'undefined') Fama.add(1, 'bar'); showToast(`✋ Los separas. El Chato te lo agradece: ${r} PTA y una caña a cuenta de la casa`); this.heal(12); }
      else { P.hp -= 8; Game.updateHud(); showToast('🤕 Te llevas un guantazo al separarlos. Siguen a lo suyo'); this.say(Interior.P.x, Interior.P.y - 40, '-8', '#f87171', 0.9); }
    },
    meterse() {
      closeModal(); const B = this.brawl; if (!B) return; const p = Interior.P;
      const tgt = Math.hypot(B.a.x - p.x, B.a.y - p.y) <= Math.hypot(B.b.x - p.x, B.b.y - p.y) ? B.a : B.b, other = tgt === B.a ? B.b : B.a;
      other.st = 'idle'; other.wait = 3; other.fhp = 0; this.brawl = null; this.crowd.forEach(n => { n.watch = false; if (n.st === 'fight') n.st = 'idle'; });
      if (window.Lucha) return this.duel(tgt, this.cDef(tgt), 'normal');
      tgt.hpMax = 40; tgt.fhp = 25; this.brawl = { a: tgt, b: null, solo: true, t: 0, hit: 0, pIn: true, pHit: 0, hurt: 0.5, ally: 0 }; showToast('🥊 ¡Te metes en la bronca! Pulsa ACCIÓN cerca de él para pegar');
    },
    apostar(side) {
      closeModal(); const B = this.brawl; if (!B || B.bet) return; if (!this.pay(40)) return; B.bet = { on: side === 1 ? B.a : B.b, n: 40 }; showToast(`💰 Apuestas 40 PTA por ${B.bet.on.name}`);
    },

    // ---------- duelos 1 contra 1 (22-lucha.js) ----------
    cDef(n) { return { name: n.name, art: { npc: n._nr != null && n._nr < 16 ? n._nr : 12 }, lvl: n.al > 70 ? 'facil' : 'normal', hp: 85, specials: n.al > 70 ? [] : ['litronazo'] }; },
    retoModal(n) {
      this._reto = n;
      openModal(`💢 ${n.name} TE RETA`, `<p style="margin:0">Se te planta delante oliendo a anís: <i>"${pick(['Tú y yo, fuera… no, aquí mismo.', '¿Te crees muy chulo, eh?', 'A ver si eres tan duro como dicen.'])}"</i></p>`,
        `<button class="btn-84 btn-amber" onclick="closeModal();Bar.duel(Bar._reto,Bar.cDef(Bar._reto),'reto')">🥊 ACEPTAR</button> <button class="btn-84 btn-blue" onclick="closeModal();Bar.gallina()">🐔 PASAR</button>`);
    },
    gallina() { const n = this._reto; this._reto = null; if (n) { n.st = 'idle'; n.wait = 3; this.say(n.x, n.y - 38, '¡GALLINA!', '#f87171', 1.5); } try { Fama.add(-1); } catch (e) { } showToast('🐔 Todo el bar se ríe de ti (−fama)'); },
    duel(n, def, why) {
      if (!window.Lucha || Lucha.on) return; const P = Game.player; n.st = 'idle'; n.watch = false; n.reta = 0;
      this.crowd.forEach(c => { if (c !== n && c.st !== 'leave' && c.st !== 'lie') { c.watch = false; c.st = 'idle'; c.wait = 3; } });
      Lucha.start({ rival: def, venue: 'bar', onEnd: (win) => {
        if (win) {
          const boss = why === 'rival', r = Math.round(boss ? rnd(180, 280) : why === 'deuda' ? rnd(110, 180) : rnd(40, 90)); P.pelas += r; Game.updateHud();
          try { Fama.add(boss ? 5 : 2, 'bar'); } catch (e) { } try { Game.addScore(boss ? 400 : 150, 'BRONCA EN EL BAR', '#fbbf24'); } catch (e) { }
          n.st = 'lie'; n.down = 6; n.special = null; n.deudor = false; this.say(n.x, n.y - 40, '¡K.O.!', '#fbbf24', 1.6);
          this.crowd.forEach(c => { if (c !== n && c.st !== 'leave') this.say(c.x, c.y - 38, pick(['¡OLÉ!', '¡Qué paliza!', '👏']), '#fde68a', 1.4); });
          showToast(boss ? `☠ ¡Has tumbado al lugarteniente rival! +${r} PTA` : why === 'deuda' ? `💶 Cobras la deuda con intereses: +${r} PTA` : `🥊 Ganas la pelea y te quedas con ${r} PTA de su bolsillo`);
        } else { n.special = null; this.knockout(); }
      } });
    },

    // ---------- Vargas: jefe del bar ----------
    vcd: 0,
    vargasOk() { return window.Lucha && !Lucha.on && Date.now() > this.vcd; },
    vargasReta() {
      if (!this.vargasOk() || this.modalOpen() || !this.on) return;
      openModal('☠ VARGAS TE RETA', `<p style="margin:0">El inspector se levanta de su mesa y se quita la americana. <i>"${pick(['Mucho chulito por el barrio, ¿eh? A ver qué tal sin tus amigos.', 'Aquí mando yo, chaval. Te lo voy a explicar a mi manera.', 'Me han dicho que vas de valiente. Demuéstramelo.'])}"</i></p><p style="margin:6px 0 0;color:#f87171"><b>Es un jefe: porrazo y embestida. Si ganas, se olvida de ti un buen rato.</b></p>`,
        `<button class="btn-84 btn-amber" onclick="closeModal();Bar.vargasDuel()">🥊 ACEPTAR</button> <button class="btn-84 btn-blue" onclick="closeModal();Bar.vargasNo()">🙇 AGACHAR LA CABEZA</button>`);
    },
    vargasNo() { this.vcd = Date.now() + 5 * 60 * 1000; try { Fama.add(-2); } catch (e) { } showToast('🙇 "Eso me parecía." Vargas vuelve a su mesa riéndose (−fama)'); },
    vargasDuel() {
      if (!window.Lucha || Lucha.on) return; const G = Game, P = G.player; this.vcd = Date.now() + 8 * 60 * 1000;
      Lucha.start({ rival: Lucha.defFromPed({ story: 'vargas' }), venue: 'bar', onEnd: (win) => {
        if (win) {
          P.pelas += 450; P.calenton = 0; try { G.vehicles.forEach(c => { if (c.isPoliceAI) c.gone = true; }); } catch (e) { }
          try { Fama.add(6, 'vargas'); } catch (e) { } try { G.addScore(900, 'VARGAS TUMBADO', '#fbbf24'); } catch (e) { } G.updateHud();
          this.crowd.forEach(c => { if (c.st !== 'leave') this.say(c.x, c.y - 38, pick(['¡AL MADERO!', '¡OLÉ!', '¡Qué paliza!']), '#fde68a', 1.6); });
          showToast('☠ ¡Has tumbado a Vargas! Te deja 450 PTA "para que no hables" y la búsqueda queda a cero');
        } else {
          const lost = Math.min(P.pelas, 250); P.pelas -= lost; P.hp = Math.max(20, Math.min(P.hp, 30)); try { Fama.add(-2); } catch (e) { } G.updateHud();
          showToast(`🤕 Vargas te da una lección. "La multa son ${lost} pesetas." Y se las queda`);
        }
      } });
    },

    // ---------- banda: prueba de fuerza (El Mudo) y entrenamientos ----------
    tcd: {},
    memberDef(id, lvl) { const d = Banda.DEF[id]; return { name: d.name, art: { story: id }, lvl: lvl || 'normal', hp: id === 'mudo' ? 130 : 100, specials: id === 'mudo' ? ['abrazo'] : id === 'rubio' ? ['litronazo', 'cabezazo'] : id === 'toni' ? ['llave', 'gancho'] : ['litronazo', 'gancho'] }; },
    pruebaFuerza(id) {
      if (!window.Lucha || Lucha.on) return; try { closeModal(); } catch (e) { } const d = Banda.DEF[id], G = Game, P = G.player;
      if ((this.tcd['pf_' + id] || 0) > Date.now()) return showToast(`${d.name} aún se está riendo de la última vez. Vuelve en un rato`);
      Lucha.start({ rival: Object.assign(this.memberDef(id, 'duro'), { boss: 1, name: d.name }), venue: 'calle', onEnd: (win) => {
        if (win) {
          const fee = d.fee, half = Math.round(fee / 2); if (P.pelas < half) { showToast(`💪 ${d.name} te respeta, pero aún te faltan ${half - P.pelas} PTA para la mitad de su precio`); this.tcd['pf_' + id] = 0; this.pfWon = this.pfWon || {}; this.pfWon[id] = 1; return; }
          d.fee = half; try { Banda.hire(id); } finally { d.fee = fee; } try { Fama.add(3, 'prueba de fuerza'); } catch (e) { }
          showToast(`💪 ${d.name} se levanta del suelo y te da la mano: se une a la banda por la mitad (${half} PTA)`);
        } else { this.tcd['pf_' + id] = Date.now() + 3 * 60 * 1000; P.hp = Math.max(20, Math.min(P.hp, 35)); G.updateHud(); showToast(`🤕 ${d.name} te ha dejado molido. Vuelve cuando estés más fuerte`); }
      } });
    },
    entrenar(id) {
      if (!window.Lucha || Lucha.on) return; try { closeModal(); } catch (e) { } const d = Banda.DEF[id], G = Game, P = G.player, hp0 = P.hp;
      if ((this.tcd[id] || 0) > Date.now()) return showToast(`${d.name} necesita descansar un poco antes de otro asalto`);
      this.tcd[id] = Date.now() + 2 * 60 * 1000;
      Lucha.start({ rival: this.memberDef(id, 'normal'), venue: 'bar', rounds: 1, onEnd: (win) => {
        P.hp = hp0; G.updateHud();
        if (win) { try { Fama.add(1, 'entreno'); } catch (e) { } try { G.addScore(150, 'ENTRENO', '#86efac'); } catch (e) { } showToast(`🥊 Le ganas el asalto a ${d.name}. "Vas mejorando, jefe."`); }
        else showToast(`🥊 ${d.name} te gana el asalto. "Otra vez será, jefe." (Es un entreno: no pierdes nada)`);
        const m = this.mem[id]; if (m) this.say(m.x, m.y - 40, win ? 'Buen golpe…' : '¡Je!', '#fde68a', 1.6);
      } });
    },

    // ---------- barra ----------
    menu() {
      if (this.modalOpen()) return; const al = this.alc | 0;
      openModal('🍺 BARRA · EL CHATO', `<p style="margin:0 0 6px">El Chato seca un vaso sin mirarte. <i>"¿Qué va a ser?"</i></p><p style="margin:0;color:#a8b3c2">Estás <b style="color:#fbbf24">${this.label()}</b> (${al}%). Con unas copas te vuelves <b>valiente</b> y pegas más fuerte; pasado cierto punto te tambaleas y a las malas te caes redondo.</p>`,
        `<button class="btn-84" onclick="Bar.drink('cana')">🍺 Caña · 30 PTA</button> <button class="btn-84" onclick="Bar.drink('chupito')">🥃 Chupito · 20 PTA</button> <button class="btn-84" onclick="Bar.drink('carajillo')">☕ Carajillo · 45 PTA</button> <button class="btn-84 btn-green" onclick="Bar.drink('tapa')">🍢 Tapa · 25 PTA</button> <button class="btn-84 btn-amber" onclick="Bar.drink('ronda')">🍻 RONDA PARA TODOS · 150 PTA</button> <button class="btn-84 btn-blue" onclick="closeModal()">Nada</button>`);
    },
    drink(k) {
      const D = { cana: [30, 12, 14, '🍺 Una caña bien tirada: +12 salud'], chupito: [20, 3, 22, '🥃 Chupito de anís. Te arde y te gusta'], carajillo: [45, 20, 10, '☕ Carajillo con coñac: +20 salud'], tapa: [25, 25, -12, '🍢 Tapa de tortilla: +25 salud y se te asienta el estómago'] };
      if (k === 'ronda') {
        if (!this.pay(150)) return; closeModal(); this.crowd.forEach(n => { n.al = Math.max(0, n.al - 15); this.say(n.x, n.y - 38, pick(['¡Viva el Chato!', '🍻', '¡Invita la casa!']), '#fde68a', 1.8); });
        this.nextBrawl += 60; this.alc = Math.min(99, this.alc + 8); if (typeof Fama !== 'undefined') Fama.add(2, 'ronda'); showToast('🍻 ¡Ronda para todos! El bar entero te mira con buenos ojos (+fama)'); return;
      }
      const d = D[k]; if (!d || !this.pay(d[0])) return; closeModal(); this.heal(d[1]); this.alc = clamp(this.alc + d[2], 0, 100); showToast(d[3] + (this.alc >= 40 && d[2] > 0 ? ` · estás ${this.label()}` : ''));
      if (this.alc >= 100) this.passOut(); else if (this.alc >= 65 && d[2] > 0) showToast('🥴 Vas muy pasado. Otra más y te caes');
    },

    // ---------- la banda ----------
    banda() {
      if (this.modalOpen() || typeof Banda === 'undefined') return; const rows = [];
      for (const id in Banda.DEF) {
        const d = Banda.DEF[id], c = Banda.m[id], ok = (typeof Fama !== 'undefined' ? Fama.v : 0) >= d.fama;
        if (c) {
          const dn = c.down > 0, pct = dn ? 0 : Math.round(100 * c.hp / d.hp), need = dn || c.hp < d.hp - 1;
          rows.push(`<div style="display:flex;gap:8px;align-items:center;margin:6px 0"><div style="flex:1"><b>${d.name}</b> · ${d.rol}<br><small style="color:${dn ? '#f87171' : '#86efac'}">${dn ? '🚑 Herido: fuera de combate' : 'Salud ' + pct + '%'}</small></div>${need ? `<button class="btn-84 btn-green" onclick="Bar.cure('${id}')">🩹 Curar · 60 PTA</button>` : (window.Lucha ? `<button class="btn-84" onclick="Bar.entrenar('${id}')">🥊 Entrenar</button>` : '<span style="color:#86efac">✔ a punto</span>')}</div>`);
        } else {
          rows.push(`<div style="display:flex;gap:8px;align-items:center;margin:6px 0"><div style="flex:1"><b>${d.name}</b> · ${d.rol}<br><small style="color:#a8b3c2">Ficha: ${fmt(d.fee)} PTA${d.fama ? ' · Fama ' + d.fama + '+' : ''}</small></div>${ok ? `<button class="btn-84 btn-amber" onclick="closeModal();Banda.offer('${id}')">🤝 Hablar</button>` : '<span style="color:#f87171">⛔ aún no se fía de ti</span>'}</div>`);
        }
      }
      openModal('🤝 LA MESA DE LA BANDA', `<p style="margin:0 0 6px">Aquí se reúne la banda. Desde esta mesa puedes fichar gente, curarla o invitarla a una ronda.</p>${rows.join('')}`,
        `<button class="btn-84 btn-amber" onclick="Bar.rondaBanda()">🍻 Ronda de la banda · 120 PTA</button> ${window.Bandas ? '<button class="btn-84" style="border-color:#f87171;color:#fecaca" onclick="Bandas.quedada()">⚔️ QUEDADA EN EL DESCAMPADO</button> ' : ''}<button class="btn-84" onclick="Bar.tablon()">📋 Tablón</button> <button class="btn-84 btn-blue" onclick="closeModal()">Cerrar</button>`);
    },
    cure(id) { if (!this.pay(60)) return; const c = Banda.m[id], d = Banda.DEF[id]; if (!c) return; c.hp = d.hp; c.down = 0; showToast(`🩹 ${d.name} queda como nuevo`); closeModal(); this.banda(); },
    rondaBanda() {
      if (!this.allies().length && !Object.keys(Banda.m).length) { showToast('Aún no tienes banda a la que invitar'); return; } if (!this.pay(120)) return;
      for (const id in Banda.m) { const c = Banda.m[id], d = Banda.DEF[id]; c.hp = d.hp; c.down = 0; } if (typeof Fama !== 'undefined') Fama.add(1, 'banda'); closeModal(); showToast('🍻 Ronda para la banda: todos en plena forma'); Object.values(this.mem).forEach(m => this.say(m.x, m.y - 40, '¡Salud!', '#fde68a', 1.6));
    },
    tablon() {
      if (!this.modalOpen()) { } const G = Game, ICON = { pharmacy: '💊', bank: '🏦', market: '⚖️', tienda: '🛒' };
      const blds = (G.buildings || []).filter(b => b.name && ICON[b.type]).slice(0, 12);
      const rows = blds.map(b => { const cd = Math.ceil(b.cooldown || 0); return `<div style="display:flex;justify-content:space-between;margin:4px 0"><span>${ICON[b.type]} ${b.name}</span><b style="color:${cd > 0 ? '#f87171' : '#86efac'}">${cd > 0 ? '⏳ ' + cd + ' s' : '✔ a tiro'}</b></div>`; }).join('') || '<i>Hoy no hay nada apuntado.</i>';
      openModal('📋 TABLÓN DE ENCARGOS', `<p style="margin:0 0 6px">Los objetivos que anda apuntando la banda en la pared del bar. Si ves "a tiro", nadie ha tocado ese sitio últimamente.</p>${rows}<p style="margin:8px 0 0;color:#a8b3c2"><small>Cuando entre El Soplón, por 50 PTA te cambia el turno de uno de los sitios en enfriamiento.</small></p>`,
        `<button class="btn-84 btn-blue" onclick="closeModal()">Cerrar</button>`);
    },

    // ---------- dibujo ----------
    drawOne(ctx, n) {
      const G = Game, moving = !!n.mv; let a = n;
      ctx.save();
      if (n.st === 'lie') { ctx.translate(n.x, n.y); ctx.rotate(Math.PI / 2); ctx.translate(-n.x, -n.y + 4); ctx.globalAlpha = 0.9; }
      else if (n.dance) ctx.translate(0, -Math.abs(Math.sin(G.tick * 7 + n.ph)) * 3);
      else if (n.al > 80 && n.st === 'idle') ctx.translate(Math.sin(G.tick * 2 + n.ph) * 1.6, 0);
      let ok = false;
      if (n.story) { ok = CharArt.drawStory(ctx, n.story, n.x, n.y, n, moving); if (!ok && n.story !== 'soplon' && n.story !== 'rival') ok = false; }
      if (!ok) { ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(n.x + 2, n.y + 5, 10, 6, 0, 0, 7); ctx.fill(); ok = CharArt.drawNPC(ctx, n, moving, n.role || 'civil'); }
      if (!ok) { ctx.fillStyle = '#a8a29e'; ctx.beginPath(); ctx.arc(n.x, n.y, 8, 0, 7); ctx.fill(); }
      ctx.restore();
      if (n.st === 'fight' && n.fhp > 0) { const w = 26, f = clamp(n.fhp / (n.hpMax || 40), 0, 1); ctx.fillStyle = '#000'; ctx.fillRect(n.x - w / 2 - 1, n.y - 41, w + 2, 6); ctx.fillStyle = f > 0.4 ? '#4ade80' : '#f87171'; ctx.fillRect(n.x - w / 2, n.y - 40, w * f, 4); }
      if (n.deudor) { ctx.font = '14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('💶', n.x, n.y - 36 + Math.sin(G.tick * 4) * 2); }
      if (n.special === 'soplon') { ctx.font = '14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('❕', n.x, n.y - 38 + Math.sin(G.tick * 5) * 2); }
      if (n.special === 'rival' && !n.rivalFight) { ctx.font = '14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('💢', n.x, n.y - 38 + Math.sin(G.tick * 5) * 2); }
    },
    drawActors(ctx, pred) {
      const all = this.crowd.concat(Object.values(this.mem)).filter(pred).sort((u, v) => u.y - v.y);
      all.forEach(n => this.drawOne(ctx, n));
    },
    drawTablon(ctx) {
      const x = 346, y = 22, w = 64, h = 38, G = Game; ctx.save();
      ctx.fillStyle = '#5b3a1e'; ctx.fillRect(x - 3, y - 3, w + 6, h + 6); ctx.fillStyle = '#b07a43'; ctx.fillRect(x, y, w, h);
      [['#fef3c7', 6, 5], ['#fde68a', 26, 8], ['#fecaca', 44, 5], ['#e5e7eb', 12, 21], ['#fef3c7', 36, 22]].forEach(([c, dx, dy], i) => { ctx.save(); ctx.translate(x + dx + 8, y + dy + 6); ctx.rotate((i % 2 ? 0.08 : -0.06)); ctx.fillStyle = c; ctx.fillRect(-8, -6, 16, 12); ctx.fillStyle = '#7f1d1d'; ctx.beginPath(); ctx.arc(0, -5, 1.6, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-6, -2, 12, 1); ctx.fillRect(-6, 1, 9, 1); ctx.restore(); });
      ctx.restore();
    },
    armas: {},
    arma(ctx, k, x, y) { const i = this.armas[k] || (this.armas[k] = CharArt.load(`assets/lucha/arma_${k}.webp`)), h = k === 'botella' ? 18 : 24; if (CharArt.ok(i)) ctx.drawImage(i, x - h * i.naturalWidth / i.naturalHeight / 2, y - h, h * i.naturalWidth / i.naturalHeight, h); },
    drawFx(ctx) {
      this.drawTablon(ctx);
      const B = this.brawl; if (B && B.items) { ctx.save(); ctx.font = '16px sans-serif'; ctx.textAlign = 'center'; B.items.forEach(it => { const bob = Math.sin(this.t * 4 + it.x) * 1.5; ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(it.x, it.y + 4, 8, 3, 0, 0, 7); ctx.fill(); this.arma(ctx, it.k, it.x, it.y + 4 + bob); }); ctx.restore(); }
      if (B && B.w) { const q = Interior.P; ctx.save(); ctx.font = '14px sans-serif'; ctx.textAlign = 'center'; this.arma(ctx, B.w.k, q.x + 12, q.y - 14); ctx.restore(); }
      ctx.save(); ctx.font = 'bold 11px "Share Tech Mono", monospace'; ctx.textAlign = 'center';
      this.fx.forEach(f => { const k = f.t / f.ttl, y = f.y - f.up * k, w = ctx.measureText(f.txt).width + 10; ctx.globalAlpha = 1 - Math.pow(k, 3); ctx.fillStyle = 'rgba(12,10,9,.82)'; ctx.fillRect(f.x - w / 2, y - 11, w, 15); ctx.fillStyle = f.col; ctx.fillText(f.txt, f.x, y); });
      ctx.restore();
      // copa en el aire si vas pasado
      if (this.alc > 65) { ctx.save(); ctx.globalAlpha = Math.min(0.28, (this.alc - 65) / 120); ctx.fillStyle = '#f59e0b'; ctx.fillRect(-14, -30, W + 28, H + 44); ctx.restore(); }
    }
  };

  window.Bar = Bar;

  // ---------- enganches ----------
  const wrap = (o, k, fn) => { const f = o[k]; o[k] = function () { return fn.call(this, f, ...arguments); }; };
  const isBar = () => !Bar.off && typeof Interior !== 'undefined' && Interior.on && Interior.b && Interior.b.type === BAR;
  const boot = () => {
    if (typeof Interior === 'undefined' || typeof CharArt === 'undefined' || typeof Int9 === 'undefined' || typeof Game === 'undefined') return setTimeout(boot, 300);
    if (typeof Banda !== 'undefined' && Banda.offer) {
      const of = Banda.offer;
      Banda.offer = function (id) { const r = of.apply(this, arguments); try { if (id === 'mudo' && window.Lucha && !Banda.m[id]) { const a = document.getElementById('modalActions'); if (a) a.insertAdjacentHTML('afterbegin', `<button class="btn-84" style="border-color:#f87171;color:#fecaca" onclick="Bar.pruebaFuerza('mudo')">💪 PRUEBA DE FUERZA: si le ganas, se une por la mitad${Fama.v < Banda.DEF.mudo.fama ? ' (aunque no tengas la fama)' : ''}</button> `); const b = document.getElementById('modalBody'); if (b) b.insertAdjacentHTML('beforeend', '<p style="margin:6px 0 0;color:#fca5a5"><i>Te mira de arriba abajo y hace crujir los nudillos. No dice nada, pero se entiende: "demuéstralo".</i></p>'); } } catch (e) { } return r; };
    }
    if (typeof window.openCorruptBarModal === 'function') {
      const oc = window.openCorruptBarModal;
      window.openCorruptBarModal = function () { const r = oc.apply(this, arguments); try { if (Bar.on && !Bar.off && window.Lucha) { const a = document.getElementById('modalActions'); if (a && !a.querySelector('[data-vreta]')) a.insertAdjacentHTML('beforeend', Bar.vargasOk() ? '<button class="btn-84" data-vreta="1" style="border-color:#f87171;color:#fecaca" onclick="closeModal();Bar.vargasDuel()">🥊 RETAR A VARGAS ☠</button>' : '<button class="btn-84" data-vreta="1" disabled style="opacity:.5">🥊 Vargas aún se está recuperando</button>'); } } catch (e) { } return r; };
    }
    wrap(Interior, 'defs', function (o) {
      const d = o.call(this), r = d && d[BAR]; if (!r || Bar.off) return d;
      r.it.forEach(it => { if (it[0] === 'barra') { it[6] = 'BARRA'; it[5] = '🍺'; it[7] = () => Bar.menu(); } });
      r.it.push(['mesa', 240, 140, 112, 52, '🤝', 'MESA DE LA BANDA', () => Bar.banda()], ['estante', 346, 22, 64, 38, '📋', 'TABLÓN', () => Bar.tablon()]);
      r.npc = []; return d;
    });
    wrap(Interior, 'enter', function (o, b) { const r = o.call(this, b); if (r && b && b.type === BAR && !Bar.off) Bar.start(); return r; });
    wrap(Interior, 'leave', function (o) { if (Bar.on) Bar.stop(); return o.apply(this, [].slice.call(arguments, 1)); });
    wrap(Interior, 'update', function (o, dt) { const r = o.call(this, dt); if (isBar() && Bar.on) Bar.tick(dt); return r; });
    wrap(Interior, 'hot', function (o) { if (isBar() && Bar.on) { const h = Bar.hotActor(); if (h) return h; } return o.call(this); });
    wrap(CharArt, 'drawCrew', function (o, ctx, id, p, after) {
      if (isBar() && Bar.on && p === Interior.P) { Bar.drawActors(ctx, a => a.y <= p.y); const r = o.call(this, ctx, id, p, after); Bar.drawActors(ctx, a => a.y > p.y); return r; }
      return o.call(this, ctx, id, p, after);
    });
    wrap(Int9, 'decor', function (o, ctx, I) { const r = o.call(this, ctx, I); if (isBar() && Bar.on) Bar.drawFx(ctx); return r; });
    // al salir del juego/volver al menú se limpia el efecto de pantalla
    setInterval(() => { if (!Bar.on && Bar.alc > 0) { Bar.alc = Math.max(0, Bar.alc - 1.2); } if (!Bar.on) { try { const c = Game.canvas; if (c && c.style.filter) { c.style.filter = ''; c.style.transform = ''; } } catch (e) { } } }, 1000);
  };
  boot();
})();
