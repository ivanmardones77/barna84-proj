/* ===== VIGILANTE: misión de scroll lateral estilo recreativa (avanzar y repartir) =====
   «EL PISO DE LOS ZETAS»: entras en el piso franco rival de la Finca La Mina. Cuatro tramos con parallax 2.5D:
   la calle, el portal y la escalera, el pasillo del piso y el salón, donde espera EL TENIENTE.
   - Personajes con las hojas de lucha que ya hay (assets/lucha/<id>_side.webp, celdas 160x200, pie 80,190).
     Tú: el protagonista que llevas. Ellos: macarras (te agarran), obreros (pegan fuerte), borrachos (tiran litronas).
   - Fondos: fondo_calle (lejos, parallax), texturas de interior09 (paredes y suelos), muebles de interior09/10,
     coches de perfil (vista Este de los atlas de vehículos). Todo se dibuja por capas con velocidades distintas.
   - Controles: joystick (← → andar, ↓ agacharse, ↑ saltar) · PUÑO · PATADA · SALTO · PODER (litrona).
     Teclado: A/D, S, W/espacio, J, K, I. Si te agarran: machaca botones o ← → para soltarte.
     Agachado: puño bajo. En el aire: patada voladora. Las litronas altas se esquivan agachado; las bajas, saltando.
   - Solo en horizontal en móvil (LuchaRot), como las peleas.
   API: Vigilante.start({ onEnd(win, info) }) · Vigilante.on                                                     */
(function () {
  'use strict';
  const LW = 640, LH = 360, GY = 326, SC = 0.84, GRAV = 1500;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[(Math.random() * a.length) | 0];
  const sfx = (f, t, d, v, s) => { try { AudioEngine.playOneShot(f, t, d, v, s); } catch (e) { } };
  const IMG = {};
  const im = (src) => IMG[src] || (IMG[src] = CharArt.load(src));
  const ok = (i) => CharArt.ok(i);
  const ROW = { idle: [0, 4, 6], walk: [1, 6, 10], punch: [2, 4, 0], kick: [3, 4, 0], guard: [4, 2, 4], crouch: [5, 2, 0], jump: [6, 3, 0], hit: [7, 2, 0], ko: [8, 3, 0], power: [9, 4, 0] };

  // ---------- tramos del nivel ----------
  const SEGS = [
    { name: 'LA CALLE · FINCA LA MINA', kind: 'calle', len: 1500, quota: 9, max: 3, mix: ['grab', 'grab', 'throw', 'brute'] },
    { name: 'EL PORTAL Y LA ESCALERA', kind: 'escalera', len: 1300, quota: 10, max: 3, mix: ['grab', 'throw', 'brute', 'knife'] },
    { name: 'EL PASILLO DEL PISO', kind: 'pasillo', len: 1400, quota: 12, max: 4, mix: ['grab', 'brute', 'knife', 'throw', 'brute', 'knife', 'grab'] },
    { name: 'EL SALÓN · EL TENIENTE', kind: 'salon', len: LW, quota: 0, max: 2, boss: true, mix: ['grab', 'throw', 'knife'] }
  ];
  const ETYPE = {
    grab: { id: 'bar_macarra', hp: 2, sp: 96, name: 'MACARRA' },
    brute: { id: 'bar_obrero', hp: 4, sp: 66, name: 'OBRERO DE LOS ZETAS' },
    throw: { id: 'bar_borracho', hp: 2, sp: 80, name: 'BORRACHO' },
    knife: { id: 'bar_macarra', hp: 2, sp: 110, name: 'NAVAJERO' },
    boss: { id: 'rival', hp: 26, sp: 84, name: 'EL TENIENTE' }
  };
  const WP = { bottle: { n: 'BOTELLA', mult: 2, uses: 1 }, stool: { n: 'TABURETE', mult: 3, uses: 1 }, bat: { n: 'BATE', mult: 2.2, uses: 3 } };
  const BUFK = ['up', 'punch', 'kick', 'power'];
  const PSTAT = { angel: { hp: 100, sp: 128, dmg: 1 }, merche: { hp: 90, sp: 142, dmg: 1 }, toni: { hp: 130, sp: 118, dmg: 1.4 }, paco: { hp: 95, sp: 124, dmg: 1 } };

  const V = {
    on: false, el: null, cv: null, g: null, R: 1, keys: {}, btn: {}, prev: {},
    start(cfg) {
      if (this.on || (window.Lucha && Lucha.on) || (window.Arena && Arena.on)) return false;
      this.cfg = cfg || {}; this.on = true; this.build();
      const G = Game, id = CharArt.crewIdOf(G.player.charIdx), st = PSTAT[id] || PSTAT.angel;
      this.pid = id; this.pst = st;
      this.p = { x: 90, y: 0, vy: 0, face: 1, st: 'idle', t: 0, hp: st.hp, hpMax: st.hp, meter: 30, atk: null, inv: 0, grab: null, mash: 0, walkT: 0, hitDone: false, chain: 0, chainT: 0, weapon: null };
      this.items = []; this.freeze = 0; this.shake = 0; this.slowT = 0; this.bufT = {};
      this.seg = -1; this.score = 0; this.time = 210; this.ko = 0; this.fx = []; this.proj = []; this.en = []; this.txt = null; this.done = 0; this.fade = 0; this.won = false; this.combo = 0; this.comboT = 0;
      [`assets/lucha/${id}_side.webp`, 'assets/lucha/bar_macarra_side.webp', 'assets/lucha/bar_obrero_side.webp', 'assets/lucha/bar_borracho_side.webp', 'assets/lucha/rival_side.webp', 'assets/lucha/rival_side9.webp', 'assets/lucha/fondo_calle.webp',
        'assets/lucha/botella.webp', 'assets/lucha/bar_borracho_botella.webp', this.bot = id === 'angel' ? 'assets/lucha/botella.webp' : `assets/lucha/${id}_botella.webp`].forEach(im);
      this.nextSeg();
      if (window.LuchaRot) LuchaRot.enter(); this.el.style.display = 'flex'; this.fit(); this.keys = {}; this.btn = {}; this.prev = {}; this.last = performance.now();
      try { AudioEngine.updateSiren && AudioEngine.updateSiren(false); } catch (e) { }
      requestAnimationFrame(t => this.loop(t)); return true;
    },
    finish(win) {
      if (!this.on) return; this.on = false; this.el.style.display = 'none'; if (window.LuchaRot) LuchaRot.leave();
      const P = Game.player; P.hp = clamp(Math.round(this.p.hp / this.p.hpMax * P.maxHp), win ? 25 : 15, P.maxHp);
      try { if (this.cfg.onEnd) this.cfg.onEnd(win, { score: this.score, ko: this.ko, time: Math.round(this.time) }); } catch (e) { console.error(e); }
      try { Game.updateHud(); } catch (e) { }
    },
    nextSeg() {
      this.seg++; const s = SEGS[this.seg]; this.S = s; this.spawned = 0; this.killed = 0; this.spawnT = 1.4; this.cam = 0; this.camMin = 0;
      this.p.x = 80; this.p.y = 0; this.p.vy = 0; this.p.grab = null; this.p.st = 'idle'; this.en = []; this.proj = [];
      this.props = this.mkProps(s); this.items = this.mkItems(s); this.boss = null; this.bossT = s.boss ? 1.6 : 0;
      this.say(s.name, '#fbbf24', 2.2);
    },
    mkItems(s) {   // armas del entorno: botellas, taburetes y bates tirados por el piso
      if (s.boss) return [{ k: 'bottle', x: 180 }, { k: 'stool', x: 440 }];
      const L = []; for (let i = 0; i < 2; i++) L.push({ k: pick(['bottle', 'stool', 'bat']), x: rnd(260, s.len - 200) }); return L;
    },
    take(k) { if (this.bufT[k] > 0) { this.bufT[k] = 0; return true; } return false; },
    mkProps(s) {   // decorado de cada tramo, con posición fija para que no "salte" al volver
      const L = [], n = Math.ceil(s.len / 260) + 2;
      for (let i = 0; i < n; i++) {
        const x = 140 + i * 260 + ((i * 97) % 80);
        if (s.kind === 'calle') { L.push({ k: i % 3 === 1 ? 'car' : (i % 3 === 2 ? 'cont' : 'farola'), x, car: pick(['seat1430', 'seat600', 'r4l', 'seat127', 'dyane6']) }); }
        else if (s.kind === 'escalera') L.push({ k: i % 2 ? 'puerta' : 'buzon', x, n: i });
        else if (s.kind === 'pasillo') L.push({ k: ['estante', 'ventana', 'tele', 'puerta', 'sofa', 'ventana'][i % 6], x, n: i });
        else L.push({ k: ['sofa', 'tele', 'mesa', 'ventana'][i % 4], x: 60 + i * 150 });
      }
      return L;
    },

    // ---------- DOM y controles (mismo estilo que las peleas) ----------
    build() {
      if (this.el) return;
      const st = document.createElement('style');
      st.textContent = `#vigil{position:fixed;inset:0;z-index:100000;background:#050407;display:none;flex-direction:column;align-items:center;justify-content:center;touch-action:none;user-select:none;-webkit-user-select:none;font-family:"Chakra Petch",sans-serif}
#vigil canvas{display:block;background:#000}
#vigil .lpad{flex:none;margin-top:20px;width:100%;display:flex;justify-content:space-between;align-items:flex-end;padding:10px 14px;box-sizing:border-box;gap:10px}
#vigil .lzone{position:relative;width:46vw;max-width:260px;height:190px;touch-action:none}
#vigil .ljb{position:absolute;left:14px;bottom:14px;width:124px;height:124px;border-radius:50%;background:rgba(20,18,22,.55);border:2px solid rgba(255,183,3,.55);box-shadow:inset 0 0 14px rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center}
#vigil .ljk{width:50px;height:50px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ffd166,#b45309);border:2px solid #fff3db;box-shadow:0 4px 10px rgba(0,0,0,.75)}
#vigil .lact{display:flex;flex-direction:column;align-items:flex-end;gap:9px}
#vigil .lrow{display:flex;gap:9px;align-items:center}
#vigil .lb{width:66px;height:66px;border-radius:50%;background:rgba(24,21,19,.86);border:2px solid #c28b44;color:#fff4de;font:700 11px/1.08 "Chakra Petch",sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;box-shadow:0 4px 10px rgba(0,0,0,.75);transition:transform .06s}
#vigil .lb.big{width:84px;height:84px;font-size:12px;border-width:3px}
#vigil .lb.on{transform:scale(.92);filter:brightness(1.35)}
#vigil .lb.p{border-color:#f87171} #vigil .lb.g{border-color:#60a5fa}
#vigil .lx{position:absolute;top:8px;right:8px;z-index:2;border:1px solid #78716c;background:rgba(0,0,0,.6);color:#d6d3d1;border-radius:8px;padding:5px 9px;font:12px "Share Tech Mono",monospace}
#vigil .lk{color:#a8a29e;font:12px "Share Tech Mono",monospace;text-align:center;padding:8px}
#vigil.land .lpad{position:absolute;left:0;right:0;bottom:0;margin:0;pointer-events:none;opacity:.78}
#vigil.land .lpad .lb,#vigil.land .lpad .lzone{pointer-events:auto}
#vigil.desk .lpad{display:none}`;
      document.head.appendChild(st);
      const el = document.createElement('div'); el.id = 'vigil';
      el.innerHTML = `<canvas></canvas><button class="lx">🏳 HUIR</button>
<div class="lpad"><div class="lzone"><div class="ljb"><div class="ljk"></div></div></div>
<div class="lact"><div class="lrow"><div class="lb g" data-k="up">⤴<br>SALTO</div><div class="lb p" data-k="power">🍾<br>PODER</div></div><div class="lrow"><div class="lb" data-k="kick">🦶<br>PATADA</div><div class="lb big" data-k="punch">👊<br>PUÑO</div></div></div></div>
<div class="lk">A/D andar · S agacharse · W o espacio saltar · J puño · K patada · I litrona · si te agarran, machaca botones</div>`;
      document.body.appendChild(el); this.el = el; this.cv = el.querySelector('canvas'); this.g = this.cv.getContext('2d');
      el.querySelector('.lx').addEventListener('click', e => dosToques(e.currentTarget, () => { this.finish(false); }));
      el.querySelectorAll('.lb').forEach(b => {
        const k = b.dataset.k, on = (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { } this.btn[k] = true; b.classList.add('on'); }, off = () => { this.btn[k] = false; b.classList.remove('on'); };
        b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
      });
      const zone = el.querySelector('.lzone'), base = el.querySelector('.ljb'), knob = el.querySelector('.ljk'); let jid = null;
      const jmove = (e) => {
        const r = base.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let dx = (e.clientX - cx) / (r.width / 2), dy = (e.clientY - cy) / (r.height / 2); const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; }
        knob.style.transform = `translate(${dx * 38}px,${dy * 38}px)`; this.btn.left = dx < -0.35; this.btn.right = dx > 0.35; this.btn.jup = dy < -0.55; this.btn.down = dy > 0.5;
      };
      const jend = () => { jid = null; knob.style.transform = ''; this.btn.left = this.btn.right = this.btn.jup = this.btn.down = false; };
      zone.addEventListener('pointerdown', e => { e.preventDefault(); jid = e.pointerId; try { zone.setPointerCapture(e.pointerId); } catch (x) { } jmove(e); });
      zone.addEventListener('pointermove', e => { if (jid === e.pointerId) jmove(e); });
      zone.addEventListener('pointerup', jend); zone.addEventListener('pointercancel', jend);
      const KM = { KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', KeyW: 'up', ArrowUp: 'up', Space: 'up', KeyS: 'down', ArrowDown: 'down', KeyJ: 'punch', KeyK: 'kick', KeyI: 'power', KeyU: 'power', KeyL: 'power' };
      window.addEventListener('keydown', (e) => { if (!this.on) return; const k = KM[e.code]; if (k) { this.keys[k] = true; e.preventDefault(); } e.stopImmediatePropagation(); }, true);
      window.addEventListener('keyup', (e) => { if (!this.on) return; const k = KM[e.code]; if (k) this.keys[k] = false; e.stopImmediatePropagation(); }, true);
      const refit = () => { if (this.on) this.fit(); }; window.addEventListener('resize', refit); window.addEventListener('orientationchange', () => setTimeout(refit, 250));
    },
    fit() {
      const vw = window.innerWidth, vh = window.innerHeight, touch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0, port = vh > vw * 1.05;
      this.el.classList.toggle('land', touch && !port); this.el.classList.toggle('desk', !touch);
      this.el.querySelector('.lk').style.display = touch ? 'none' : 'block';
      let w = Math.min(vw, (vh - (touch && port ? 230 : touch ? 0 : 40)) * LW / LH); w = Math.max(240, w);
      const h = w * LH / LW, dpr = Math.min(2.5, window.devicePixelRatio || 1), R = w * dpr / LW;
      this.cv.style.width = w + 'px'; this.cv.style.height = h + 'px';
      this.cv.width = Math.round(LW * R); this.cv.height = Math.round(LH * R); this.R = R;
      const s = port ? Math.min(1.25, Math.max(0.85, vw / 390)) : Math.min(1, vh / 420);
      this.el.querySelectorAll('.lzone,.lact').forEach(gp => { gp.style.transform = `scale(${s.toFixed(2)})`; gp.style.transformOrigin = gp.classList.contains('lzone') ? 'left bottom' : 'right bottom'; });
    },
    inp(k) { return !!(this.keys[k] || this.btn[k] || (k === 'up' && this.btn.jup)); },
    pressed(k) { return this.inp(k) && !this.prev[k]; },
    say(txt, col, ttl) { this.txt = { txt, col: col || '#fff', t: 0, ttl: ttl || 1.2 }; },

    // ---------- bucle ----------
    loop(t) {
      if (!this.on) return;
      const dt = Math.min(0.05, (t - this.last) / 1000 || 0.016); this.last = t;
      if (window.LuchaRot && LuchaRot.wait()) { this.keys = {}; this.btn = {}; requestAnimationFrame(tt => this.loop(tt)); return; }
      for (const k of BUFK) { if (this.pressed(k)) this.bufT[k] = 0.2; else if (this.bufT[k] > 0) this.bufT[k] -= dt; }
      this.shake = Math.max(0, this.shake - dt * 28);
      if (this.freeze > 0) this.freeze -= dt; else { let sd = dt; if (this.slowT > 0) { this.slowT -= dt; sd *= 0.35; } this.update(sd); }
      this.render();
      ['left', 'right', 'up', 'down', 'punch', 'kick', 'power'].forEach(k => this.prev[k] = this.inp(k));
      requestAnimationFrame(tt => this.loop(tt));
    },
    update(dt) {
      const p = this.p, S = this.S;
      if (this.txt) { this.txt.t += dt; if (this.txt.t > this.txt.ttl) this.txt = null; }
      this.fx = this.fx.filter(f => (f.t += dt) < f.ttl);
      if (this.done) { this.done -= dt; if (this.done <= 0) this.finish(this.won); return; }
      if (this.fade > 0) { this.fade -= dt; if (this.fade <= 0.5 && !this.faded) { this.faded = true; this.nextSeg(); } return; }
      this.time -= dt; if (this.time <= 0) { this.time = 0; this.say('¡SE ACABÓ EL TIEMPO!', '#f87171', 2.5); this.won = false; this.done = 2.5; return; }
      if (this.comboT > 0) { this.comboT -= dt; if (this.comboT <= 0) this.combo = 0; }
      this.updPlayer(dt);
      this.updEnemies(dt);
      this.updProj(dt);
      this.spawn(dt);
      // cámara: solo avanza
      const maxCam = Math.max(0, S.len - LW);
      this.cam = clamp(Math.max(this.cam, p.x - LW * 0.42), this.camMin, maxCam);
      // salida del tramo
      const cleared = S.boss ? (this.boss && this.boss.hp <= 0) : this.killed >= S.quota;
      if (!S.boss && cleared && p.x > S.len - 50) { this.fade = 1; this.faded = false; sfx(300, 'sine', 0.3, 0.06, 140); }
      if (S.boss && cleared && !this.done) { this.won = true; this.done = 3.2; this.say('¡PISO LIMPIO!', '#4ade80', 3); sfx(660, 'square', 0.4, 0.06, 990); }
    },
    updPlayer(dt) {
      const p = this.p, S = this.S, st = this.pst;
      p.t += dt; if (p.inv > 0) p.inv -= dt; if (p.chainT > 0) p.chainT -= dt;
      if (p.st === 'ko') { if (p.t > 2.2 && !this.done) { this.won = false; this.done = 0.6; } return; }
      if (p.st === 'hit') { p.x += p.kb * dt; p.kb *= 0.86; if (p.t > 0.34) p.st = 'idle'; this.bound(p); return; }
      if (p.grab) {   // agarrado: machacar para soltarse
        p.st = 'grabbed'; p.hp -= 7 * dt;
        ['left', 'right', 'punch', 'kick', 'up'].forEach(k => { if (this.pressed(k)) { p.mash++; sfx(500 + p.mash * 40, 'square', 0.04, 0.03); } });
        if (p.mash >= 7) { const e = p.grab; p.grab = null; p.mash = 0; p.st = 'idle'; p.inv = 0.5; if (e) { this.hurt(e, 1, p.face, true); } this.say('¡SUELTA!', '#fde68a', 0.7); }
        if (p.hp <= 0) this.pDie();
        return;
      }
      const air = p.y < 0 || p.vy < 0;
      if (p.atk) {
        p.atk.t += dt; const A = p.atk;
        if (!A.hitDone && A.t >= A.a0 && A.t <= A.a1) this.pHit(A);
        if (A.t >= A.end) { if (A.k === 'punch' && !A.air) p.chainT = 0.55; p.atk = null; p.st = air ? 'jump' : 'idle'; }
      }
      // gravedad
      if (air) { p.vy += GRAV * dt; p.y += p.vy * dt; if (p.y >= 0) { if (p.vy > 300) this.fx.push({ k: 'dust', x: p.x, y: -2, t: 0, ttl: 0.35 }); p.y = 0; p.vy = 0; if (p.atk && p.atk.air) p.atk = null; } }
      const crouch = this.inp('down') && !air;
      let mv = 0;
      if (!p.atk || air) { if (this.inp('left')) mv -= 1; if (this.inp('right')) mv += 1; }
      if (crouch && !air) mv = 0;
      if (mv && !(p.atk && !air)) p.face = mv;
      p.x += mv * st.sp * dt * (air ? 0.9 : 1);
      this.bound(p);
      if (!p.atk) {
        if (this.take('up') && !air) { p.vy = -560; p.y = -1; sfx(240, 'sine', 0.12, 0.04, 380); }
        else if (this.take('punch')) p.atk = air ? this.mkAtk('kick', true) : (crouch ? this.mkAtk('low') : this.mkAtk('punch'));
        else if (this.take('kick')) p.atk = air ? this.mkAtk('kick', true) : (crouch ? this.mkAtk('low') : this.mkAtk('kick'));
        else if (this.take('power')) { if (p.meter >= 35) { p.meter -= 35; p.atk = this.mkAtk('power'); } else this.say('SIN MALA LECHE', '#a8a29e', 0.6); }
      }
      if (!p.weapon && !air) for (let i = 0; i < this.items.length; i++) { const it = this.items[i]; if (Math.abs(it.x - p.x) < 24) { p.weapon = { k: it.k, uses: WP[it.k].uses }; this.items.splice(i, 1); this.say(WP[it.k].n + ' · ¡ÚSALA!', '#fde68a', 0.9); sfx(520, 'square', 0.08, 0.04, 780); break; } }
      p.st = p.atk ? p.atk.k : (air ? 'jump' : (crouch ? 'crouch' : (mv ? 'walk' : 'idle')));
      if (mv && !air) p.walkT += dt;
    },
    mkAtk(k, air) {
      const T = { punch: { a0: 0.07, a1: 0.16, end: 0.26, range: 54, dmg: 1, h: 'high' }, kick: { a0: 0.12, a1: 0.24, end: 0.38, range: 72, dmg: 1.5, h: 'high' }, low: { a0: 0.06, a1: 0.16, end: 0.28, range: 56, dmg: 1, h: 'low' }, power: { a0: 0.22, a1: 0.24, end: 0.42, range: 0, dmg: 0, h: 'high' } }[k];
      const A = Object.assign({ k, t: 0, hitDone: false, air: !!air }, T); if (air) { A.a0 = 0.02; A.a1 = 0.5; A.end = 0.55; A.range = 64; A.dmg = 1.5; A.h = 'any'; }
      const p = this.p;
      if (k === 'punch' && !air) { p.chain = p.chainT > 0 ? (p.chain % 3) + 1 : 1; if (p.chain === 3) { A.fin = true; A.dmg = 1.8; A.a0 = 0.1; A.a1 = 0.2; A.end = 0.4; A.range = 62; } }
      if (p.weapon && !air && (k === 'punch' || k === 'kick' || k === 'low')) { const W = WP[p.weapon.k]; A.dmg *= W.mult; A.range += 14; A.w = p.weapon.k; if (A.w === 'stool') { A.a0 = 0.16; A.a1 = 0.28; A.end = 0.5; } if (W.mult >= 2.2) A.fin = true; }
      if (air) A.fin = true;
      sfx(A.fin ? 140 : (k === 'kick' ? 180 : 260), A.fin ? 'sawtooth' : 'square', A.fin ? 0.09 : 0.06, 0.035, 90);
      return A;
    },
    pHit(A) {
      const p = this.p;
      if (A.k === 'power') { A.hitDone = true; this.proj.push({ x: p.x + p.face * 30, y: -64, vx: p.face * 360, own: 'p', img: this.bot, rot: 0, h: 'high' }); sfx(420, 'triangle', 0.15, 0.05, 200); return; }
      let any = false;
      for (const e of this.en) {
        if (e.hp <= 0 || e.st === 'ko' || e.st === 'down') continue;
        const dx = (e.x - p.x) * p.face; if (dx < -8 || dx > A.range + 18) continue;
        if (e.type === 'boss' && e.st === 'guard' && e.face === -p.face) { this.fx.push({ k: 'blk', x: e.x - e.face * 14, y: -70, t: 0, ttl: 0.2 }); sfx(900, 'square', 0.05, 0.03); any = true; continue; }
        this.hurt(e, A.dmg * this.pst.dmg, p.face, false, A.fin); any = true; if (!A.air) break;
      }
      if (any) { A.hitDone = true; if (A.w && p.weapon) { p.weapon.uses--; if (p.weapon.uses <= 0) { this.fx.push({ k: 'glass', x: p.x + p.face * 40, y: -70, t: 0, ttl: 0.35 }); this.say(WP[p.weapon.k].n + ' ROTA', '#a8a29e', 0.8); sfx(1400, 'square', 0.06, 0.04); p.weapon = null; } } }
    },
    hurt(e, dmg, dir, release, fin) {
      if (e.type === 'boss') dmg = Math.min(dmg, 1.6);   // las armas no despachan al jefe de tres golpes
      e.hp -= dmg; e.st = 'hit'; e.t = 0; e.kb = dir * (release ? 220 : 120); e.atkT = 0; if (e === this.p.grab) this.p.grab = null;
      this.p.meter = Math.min(100, this.p.meter + 8); this.combo++; this.comboT = 1.4; this.score += 50 * Math.min(5, this.combo);
      this.fx.push({ k: 'hit', x: e.x - dir * 6, y: -78 + rnd(-10, 14), t: 0, ttl: 0.22 }); sfx(130 + Math.random() * 40, 'sawtooth', 0.08, 0.06, 60);
      this.freeze = Math.max(this.freeze, fin ? 0.1 : dmg >= 1.5 ? 0.065 : 0.045); this.shake = Math.max(this.shake, fin ? 5 : 2.2); this.fx.push({ k: 'ring', x: e.x, y: -78, t: 0, ttl: 0.25 });
      if (fin) sfx(70, 'sine', 0.18, 0.09, 40);
      if (fin && e.hp > 0 && e.type !== 'boss') { e.st = 'down'; e.t = 0; e.kb = dir * 280; }
      if (e.hp <= 0) { e.st = 'ko'; e.t = 0; this.ko++; this.killed++; this.score += e.type === 'boss' ? 5000 : 200; if (e.type === 'brute' && Math.random() < 0.35) this.items.push({ k: 'bat', x: e.x }); if (e.type === 'boss') { this.slowT = 1; this.shake = 10; this.say('¡EL TENIENTE, AL SUELO!', '#fbbf24', 2.4); sfx(90, 'sawtooth', 0.6, 0.08, 40); } }
    },
    pDamage(dmg, dir) {
      const p = this.p; if (p.inv > 0 || p.st === 'ko') return;
      p.hp -= dmg; p.grab = null; p.atk = null; p.st = 'hit'; p.t = 0; p.kb = dir * 150; p.inv = 0.7; p.y = 0; p.vy = 0; this.combo = 0;
      this.fx.push({ k: 'hit', x: p.x, y: -80, t: 0, ttl: 0.22 }); sfx(110, 'sawtooth', 0.1, 0.07, 50); this.freeze = Math.max(this.freeze, 0.08); this.shake = Math.max(this.shake, 6);
      if (p.hp <= 0) this.pDie();
    },
    pDie() { const p = this.p; p.hp = 0; p.st = 'ko'; p.t = 0; p.grab = null; this.say('K.O.', '#f87171', 2.4); },
    bound(o) { o.x = clamp(o.x, this.cam + 22, Math.min(this.S.len - 18, this.cam + LW - 22)); },

    // ---------- enemigos ----------
    spawn(dt) {
      const S = this.S;
      if (S.boss) {
        if (!this.boss) { this.bossT -= dt; if (this.bossT <= 0) { this.boss = this.mkEn('boss', this.cam + LW + 40); this.en.push(this.boss); this.say('EL TENIENTE', '#f87171', 1.8); } }
        else if (this.boss.hp > 0 && this.boss.hp < 16) { this.spawnT -= dt; if (this.spawnT <= 0 && this.en.filter(e => e.hp > 0 && e.type !== 'boss').length < 1) { this.spawnT = 7; this.en.push(this.mkEn(pick(S.mix), Math.random() < 0.5 ? this.cam - 30 : this.cam + LW + 30)); } }
        return;
      }
      if (this.spawned >= S.quota) return;
      this.spawnT -= dt; if (this.spawnT > 0) return;
      const alive = this.en.filter(e => e.hp > 0).length; if (alive >= S.max) { this.spawnT = 0.4; return; }
      const behind = this.spawned > 2 && Math.random() < 0.3;
      this.en.push(this.mkEn(pick(S.mix), behind ? this.cam - 30 : this.cam + LW + 30)); this.spawned++;
      this.spawnT = rnd(0.9, 2.1);
    },
    mkEn(type, x) { const T = ETYPE[type]; return { type, id: T.id, x, face: -1, st: 'walk', t: 0, hp: T.hp, sp: T.sp * rnd(0.9, 1.1), atkT: 0, cd: rnd(0.4, 1.2), kb: 0, walkT: 0 }; },
    updEnemies(dt) {
      const p = this.p;
      for (const e of this.en) {
        e.t += dt;
        if (e.st === 'ko') { e.x += (e.kb || 0) * dt; e.kb = (e.kb || 0) * 0.9; continue; }
        if (e.st === 'down') { e.x += e.kb * dt; e.kb *= 0.9; if (e.t > 0.85) { e.st = 'walk'; e.cd = 0.8; } continue; }
        if (e.st === 'hit') { e.x += e.kb * dt; e.kb *= 0.85; if (e.t > 0.32) { e.st = 'walk'; e.cd = Math.max(e.cd, 0.4); } continue; }
        const dx = p.x - e.x, ad = Math.abs(dx); if (e.st !== 'atk' && e.st !== 'grab') e.face = dx >= 0 ? 1 : -1;
        e.cd -= dt;
        if (e.type === 'grab') {
          if (e.st === 'grab') { if (p.grab !== e) { e.st = 'walk'; e.cd = 1; } else { e.x = p.x - e.face * 22; } continue; }
          if (ad > 22) { e.x += e.face * e.sp * dt; e.st = 'walk'; e.walkT += dt; }
          else if (e.cd <= 0 && !p.grab && p.inv <= 0 && p.y > -30 && p.st !== 'ko' && p.st !== 'hit') { e.st = 'grab'; p.grab = e; p.mash = 0; p.atk = null; this.say('¡TE HAN AGARRADO! MACHACA', '#fde68a', 1.2); }
          else e.st = 'idle';
        } else if (e.type === 'brute' || e.type === 'boss') {
          const boss = e.type === 'boss', rage = boss && e.hp <= 13;
          if (rage && !e.rage) { e.rage = true; this.say('¡EL TENIENTE SE ENFADA!', '#f87171', 1.6); this.shake = Math.max(this.shake, 8); sfx(70, 'sawtooth', 0.5, 0.08, 40); }
          const spd = e.sp * (rage ? 1.3 : 1);
          if (e.st === 'atk') {
            const A = e.atk; A.t += dt;
            if (!A.hit && A.t >= A.a0 && A.t <= A.a1) {
              const pd = (p.x - e.x) * e.face;
              const dodge = (A.h === 'high' && p.st === 'crouch') || (A.h === 'low' && p.y < -30);
              if (pd > -10 && pd < A.range && !dodge) { A.hit = true; this.pDamage(A.dmg, e.face); }
            }
            if (A.mv && A.t >= A.a0 && A.t <= A.a1) e.x += e.face * A.mv * dt;
            if (A.t >= A.end) { e.st = 'idle'; e.cd = (boss ? rnd(0.5, 1.1) : rnd(0.9, 1.6)) * (rage ? 0.6 : 1); }
            continue;
          }
          if (boss && e.st === 'guard') { if (e.t > 0.6) e.st = 'idle'; continue; }
          if (boss && p.atk && !p.atk.air && ad < 90 && Math.random() < 0.025) { e.st = 'guard'; e.t = 0; continue; }
          const want = boss ? (e.cd <= 0 && rage && ad > 150 && ad < 360 ? 'lunge' : (e.cd <= 0 && ad < 150 ? (ad > 80 ? 'chain' : 'punch') : null)) : (e.cd <= 0 && ad < 62 ? 'punch' : null);
          if (want) {
            e.st = 'atk'; e.t = 0;
            if (want === 'lunge') { e.atk = { k: 'chain', t: 0, a0: 0.45, a1: 0.85, end: 1.1, range: 44, dmg: 13, h: 'low', mv: 320 }; this.say('¡EMBESTIDA! ¡SALTA!', '#fca5a5', 0.8); } else
            e.atk = want === 'chain' ? { k: 'chain', t: 0, a0: 0.5, a1: 0.66, end: 0.95, range: 150, dmg: 14, h: 'high' } : { k: 'punch', t: 0, a0: boss ? 0.28 : 0.42, a1: boss ? 0.4 : 0.56, end: boss ? 0.62 : 0.85, range: boss ? 70 : 66, dmg: boss ? 11 : 12, h: Math.random() < 0.3 ? 'low' : 'high' };
            if (want === 'chain') this.say('¡CADENAZO! ¡AGÁCHATE!', '#fca5a5', 0.8);
          } else if (ad > (boss ? 60 : 48)) { e.x += e.face * spd * dt; e.st = 'walk'; e.walkT += dt; }
          else e.st = 'idle';
        } else if (e.type === 'knife') {
          if (e.st === 'atk') {
            const A = e.atk; A.t += dt;
            if (A.t >= A.a0 && A.t <= A.a1) { e.x += e.face * A.mv * dt; if (!A.hit && Math.abs(p.x - e.x) < 28 && p.y > -30 && p.st !== 'ko') { A.hit = true; this.pDamage(A.dmg, e.face); } }
            if (A.t >= A.end) { e.st = 'idle'; e.cd = rnd(1.1, 2); }
            continue;
          }
          if (e.cd <= 0 && ad > 70 && ad < 200) { e.st = 'atk'; e.t = 0; e.atk = { k: 'dash', t: 0, a0: 0.5, a1: 0.85, end: 1.05, dmg: 10, mv: 290, h: 'low' }; sfx(900, 'triangle', 0.1, 0.03, 1300); }
          else if (ad > 120) { e.x += e.face * e.sp * dt; e.st = 'walk'; e.walkT += dt; }
          else if (ad < 70) { e.x -= e.face * e.sp * 0.6 * dt; e.st = 'walk'; e.walkT -= dt; }
          else e.st = 'idle';
        } else if (e.type === 'throw') {
          if (ad > 230 || !e.in) { e.x += e.face * e.sp * dt; e.st = 'walk'; e.walkT += dt; }
          else if (ad < 120) { e.x -= e.face * e.sp * 0.7 * dt; e.st = 'walk'; e.walkT -= dt; }
          else if (e.cd <= 0) { e.st = 'atk'; e.t = 0; e.cd = rnd(1.6, 2.4); const hi = Math.random() < 0.55; setTimeout(() => { if (!this.on || e.hp <= 0 || e.st === 'hit' || e.st === 'ko') return; this.proj.push({ x: e.x + e.face * 26, y: hi ? -78 : -18, vx: e.face * 250, own: 'e', img: 'assets/lucha/bar_borracho_botella.webp', rot: 0, h: hi ? 'high' : 'low' }); sfx(380, 'triangle', 0.1, 0.04, 220); }, 260); }
          else if (e.st === 'atk' && e.t > 0.5) e.st = 'idle';
          else if (e.st !== 'atk') e.st = 'idle';
        }
      }
      // una vez en pantalla, nadie se escapa por los bordes (los borrachos recularían para siempre)
      for (const e of this.en) { if (e.hp <= 0) continue; const inS = e.x > this.cam + 12 && e.x < this.cam + LW - 12; if (inS) e.in = true; if (e.in) e.x = clamp(e.x, this.cam + 12, this.cam + LW - 12); }
      // los que se quedan muy atrás desaparecen y vuelve a salir otro en su lugar
      this.en = this.en.filter(e => { if (e.hp > 0 && e.x < this.cam - 260) { this.spawned = Math.max(0, this.spawned - 1); return false; } return !(e.st === 'ko' && e.t > 1.6); });
    },
    updProj(dt) {
      const p = this.p;
      for (const b of this.proj) {
        b.x += b.vx * dt; b.rot += dt * 14;
        if (b.own === 'e') {
          if (Math.abs(b.x - p.x) < 18 && p.st !== 'ko') {
            const dodge = (b.h === 'high' && p.st === 'crouch') || (b.h === 'low' && p.y < -26);
            if (!dodge && p.inv <= 0) { b.dead = true; this.pDamage(8, Math.sign(b.vx)); this.fx.push({ k: 'glass', x: b.x, y: b.y, t: 0, ttl: 0.35 }); sfx(1400, 'square', 0.05, 0.03); }
          }
        } else {
          for (const e of this.en) if (e.hp > 0 && e.st !== 'ko' && e.st !== 'down' && Math.abs(e.x - b.x) < 24) { b.dead = true; this.hurt(e, 2 * this.pst.dmg, Math.sign(b.vx)); this.fx.push({ k: 'glass', x: b.x, y: b.y, t: 0, ttl: 0.35 }); break; }
        }
        if (b.x < this.cam - 60 || b.x > this.cam + LW + 60) b.dead = true;
      }
      this.proj = this.proj.filter(b => !b.dead);
    },

    // ---------- dibujo ----------
    frame(o, isP) {
      // fila y columna de la hoja según el estado
      const st = o.st;
      if (st === 'walk') return [1, ((Math.abs(o.walkT) * 10) | 0) % 6];
      if (st === 'idle') return [0, ((performance.now() / 160) | 0) % 4];
      if (st === 'crouch') return [5, 0];
      if (st === 'jump') return [6, o.vy < -150 ? 0 : (o.vy < 150 ? 1 : 2)];
      if (st === 'hit') return [7, o.t < 0.15 ? 0 : 1];
      if (st === 'ko' || st === 'down') return [8, Math.min(2, (o.t / 0.18) | 0)];
      if (st === 'guard') return [4, 0];
      if (st === 'grabbed') return [7, ((performance.now() / 120) | 0) % 2];
      if (st === 'grab') return [4, 1];
      if (isP && o.atk) { const A = o.atk, f = Math.min(3, (A.t / A.end * 4) | 0); if (A.air) return [3, 2]; if (A.k === 'low') return [5, 1]; if (A.k === 'power') return [9, f]; return [A.k === 'kick' ? 3 : 2, f]; }
      if (st === 'atk' && o.atk) { const A = o.atk, f = A.t < A.a0 ? (A.t < A.a0 * 0.5 ? 0 : 1) : (A.t <= A.a1 + 0.08 ? 2 : 3); if (A.k === 'chain') return [9, f]; return [A.h === 'low' ? 3 : 2, f]; }
      if (st === 'atk') return [9, Math.min(3, (o.t / 0.14) | 0)];
      return [0, 0];
    },
    drawChar(g, id, o, isP) {
      const [row, col] = this.frame(o, isP), x = o.x - this.cam, y = GY + (o.y || 0);
      const S = this.S;
      // sombra
      g.fillStyle = 'rgba(0,0,0,0.38)'; g.beginPath(); g.ellipse(x, GY + 1, 26 * (1 + (o.y || 0) / 400), 6, 0, 0, Math.PI * 2); g.fill();
      if (o.st === 'ko' && o.t > 1.0) g.globalAlpha = Math.max(0, 1 - (o.t - 1.0) / 0.6) * (((o.t * 14) | 0) % 2 ? 1 : 0.4);
      if (isP && o.inv > 0 && o.st !== 'hit') g.globalAlpha = ((o.inv * 20) | 0) % 2 ? 0.45 : 1;
      let img = im(`assets/lucha/${id}_side.webp`), cw = 160, fx = 80;
      if (row === 9 && id === 'rival') { const w9 = im('assets/lucha/rival_side9.webp'); if (ok(w9)) { img = w9; cw = 320; fx = 160; } }
      if (ok(img)) {
        g.save(); g.translate(x, y); g.scale(o.face * SC, SC);
        g.drawImage(img, col * cw, (row === 9 && cw === 320 ? 0 : row) * 200, cw, 200, -fx, -190, cw, 200);
        g.restore();
      } else { g.fillStyle = isP ? '#fbbf24' : '#b91c1c'; g.fillRect(x - 14, y - 110, 28, 110); }
      g.globalAlpha = 1;
    },
    tile(g, src, x0, y0, w, h, par, sc) {   // textura repetida en horizontal con parallax
      const i = im(src); if (!ok(i)) { g.fillStyle = '#2a211b'; g.fillRect(x0, y0, w, h); return; }
      const tw = i.naturalWidth * sc, th = i.naturalHeight * sc, off = -((this.cam * par) % tw);
      for (let yy = y0; yy < y0 + h; yy += th) for (let xx = off - tw; xx < w; xx += tw) g.drawImage(i, xx, yy, tw + 0.5, Math.min(th, y0 + h - yy) + 0.5);
    },
    propImg(g, src, x, yb, hgt, par) {
      const i = im(src); if (!ok(i)) return;
      const k = hgt / i.naturalHeight, w = i.naturalWidth * k, sx = x - this.cam * par;
      if (sx < -w || sx > LW + w) return; g.drawImage(i, sx - w / 2, yb - hgt, w, hgt);
    },
    drawBG(g) {
      const S = this.S, cam = this.cam;
      if (S.kind === 'calle') {
        const f = im('assets/lucha/fondo_calle.webp');
        if (ok(f)) {   // lejos: la calle de noche, espejada para que no se note la costura
          const k = (GY + 6) / (f.naturalHeight * 0.86), w = f.naturalWidth * k, off = -((cam * 0.35) % (w * 2));
          for (let xx = off; xx < LW; xx += w) { const flip = Math.round((xx - off) / w) % 2 === 1; g.save(); if (flip) { g.translate(xx + w, 0); g.scale(-1, 1); g.drawImage(f, 0, 0, w, f.naturalHeight * k); } else g.drawImage(f, xx, 0, w, f.naturalHeight * k); g.restore(); }
        } else { g.fillStyle = '#1a1424'; g.fillRect(0, 0, LW, LH); }
        g.fillStyle = 'rgba(10,8,20,0.28)'; g.fillRect(0, 0, LW, GY);
        // coches aparcados y contenedores (plano medio, parallax 0.8)
        for (const o of this.props) {
          if (o.k === 'car') { const spec = VEHICLES[o.car], pk = spec && (spec.dirPack || ({ seat1430: 's1430', dyane6: 'dyane' })[o.car]), P = pk && typeof DIR_VEH_PACKS !== 'undefined' && DIR_VEH_PACKS[pk];
            if (P) { const ci = im(P.src); if (ok(ci)) { const FW = P.fw || 160, FH = P.fh || 144, s = 0.95, sx = o.x - cam * 0.8; if (sx > -200 && sx < LW + 200) g.drawImage(ci, 0, 0, FW, FH, sx - FW * s / 2, GY - 34 - FH * s * 0.72, FW * s, FH * s); } } }
          else if (o.k === 'cont') this.propImg(g, 'assets/v7/cont0.webp', o.x, GY - 30, 52, 0.8);
        }
        // acera y asfalto (plano de juego, parallax 1)
        if (ok(f)) {   // suelo: la acera y el asfalto de la propia ilustración, en el plano de juego (parallax 1)
          const sy = f.naturalHeight * 0.705, sh = f.naturalHeight - sy, sx0 = 320, sw = f.naturalWidth - sx0, k = (LH - GY + 26) / sh, w = sw * k, off = -((cam) % (w * 2));
          for (let xx = off; xx < LW; xx += w) { const flip = Math.round((xx - off) / w) % 2 === 1; g.save(); if (flip) { g.translate(xx + w, 0); g.scale(-1, 1); g.drawImage(f, sx0, sy, sw, sh, 0, GY - 26, w, sh * k); } else g.drawImage(f, sx0, sy, sw, sh, xx, GY - 26, w, sh * k); g.restore(); }
        }
        g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(0, GY - 26, LW, LH - GY + 26);
        return;
      }
      // interiores: pared (plano 1), ventanas que dejan ver la ciudad (0.4), suelo
      const wall = S.kind === 'escalera' ? 'assets/interior09/walls/estuco.webp' : S.kind === 'pasillo' ? 'assets/interior09/walls/madera_panel.webp' : 'assets/interior09/walls/ladrillo.webp';
      const floor = S.kind === 'escalera' ? 'assets/interior09/floors/damero.webp' : S.kind === 'pasillo' ? 'assets/interior09/floors/madera.webp' : 'assets/interior09/floors/moqueta.webp';
      this.tile(g, wall, 0, 0, LW, GY - 20, 1, 0.9);
      if (S.kind === 'escalera') { this.tile(g, 'assets/interior09/walls/azul_zocalo.webp', 0, GY - 92, LW, 72, 1, 0.56); this.stairs(g); }
      if (S.kind === 'pasillo') { this.tile(g, 'assets/interior09/walls/estuco.webp', 0, 0, LW, 120, 1, 0.9); g.fillStyle = '#3f2a1a'; g.fillRect(0, 118, LW, 6); }
      for (const o of this.props) this.prop(g, o);
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, GY - 22, LW, 4);
      // suelo con perspectiva: franjas que se estrechan hacia el fondo
      const fl = im(floor);
      if (ok(fl)) { for (let r = 0; r < 6; r++) { const y0 = GY - 18 + r * ((LH - GY + 18) / 6), hh = (LH - GY + 18) / 6 + 1, sc = 0.28 + r * 0.05, tw = fl.naturalWidth * sc, off = -((cam * (0.92 + r * 0.03)) % tw); for (let xx = off - tw; xx < LW; xx += tw) g.drawImage(fl, 0, (r * 40) % fl.naturalHeight, fl.naturalWidth, 40, xx, y0, tw + 0.5, hh); } }
      const gr = g.createLinearGradient(0, GY - 20, 0, LH); gr.addColorStop(0, 'rgba(0,0,0,0.45)'); gr.addColorStop(1, 'rgba(0,0,0,0.05)'); g.fillStyle = gr; g.fillRect(0, GY - 20, LW, LH - GY + 20);
      // luz de fluorescente
      const lg = g.createRadialGradient(LW / 2, 30, 10, LW / 2, 80, 360); lg.addColorStop(0, 'rgba(255,240,200,0.10)'); lg.addColorStop(1, 'rgba(0,0,0,0.30)'); g.fillStyle = lg; g.fillRect(0, 0, LW, LH);
    },
    stairs(g) {   // escalera de fondo (plano 0.9) que sube en diagonal
      const cam = this.cam * 0.9;
      g.save(); g.fillStyle = 'rgba(40,30,24,0.55)';
      for (let s = 0; s < 4; s++) { const bx = 300 + s * 620 - cam; if (bx < -320 || bx > LW + 40) continue; for (let i = 0; i < 12; i++) g.fillRect(bx + i * 22, GY - 26 - i * 16, 24, 6); g.strokeStyle = 'rgba(20,14,10,0.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(bx, GY - 60); g.lineTo(bx + 264, GY - 252); g.stroke(); }
      g.restore();
    },
    prop(g, o) {
      const cam = this.cam, sx = o.x - cam;
      if (sx < -220 || sx > LW + 220) return;
      if (o.k === 'puerta') { g.fillStyle = '#4a2f1d'; g.fillRect(sx - 30, GY - 150, 60, 130); g.strokeStyle = '#2a1a10'; g.lineWidth = 3; g.strokeRect(sx - 30, GY - 150, 60, 130); g.fillStyle = '#c9a227'; g.beginPath(); g.arc(sx + 20, GY - 84, 3, 0, 7); g.fill(); g.font = 'bold 12px "Share Tech Mono",monospace'; g.textAlign = 'center'; g.fillStyle = '#e7d7a8'; g.fillText(`${1 + (o.n >> 1)}º ${'ABCD'[o.n % 4]}`, sx, GY - 158); }
      else if (o.k === 'buzon') { g.fillStyle = '#5b4a2c'; g.fillRect(sx - 34, GY - 128, 68, 46); g.fillStyle = '#2b2116'; for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) g.fillRect(sx - 30 + i * 22, GY - 124 + j * 22, 18, 18); this.propImg(g, 'assets/interior10/props/fluorescente.webp', o.x, 46, 34, 1); }
      else if (o.k === 'ventana') {
        const f = im('assets/lucha/fondo_calle.webp'); g.save(); g.beginPath(); g.rect(sx - 46, GY - 210, 92, 92); g.clip();
        if (ok(f)) { const k = 0.32, ox = -((cam * 0.4 + o.x * 0.1) % (f.naturalWidth * k)); g.drawImage(f, sx - 46 + ox, GY - 230, f.naturalWidth * k, f.naturalHeight * k); g.drawImage(f, sx - 46 + ox + f.naturalWidth * k, GY - 230, f.naturalWidth * k, f.naturalHeight * k); } else { g.fillStyle = '#0b1530'; g.fillRect(sx - 46, GY - 210, 92, 92); }
        g.restore(); g.strokeStyle = '#d6c8a8'; g.lineWidth = 5; g.strokeRect(sx - 46, GY - 210, 92, 92); g.beginPath(); g.moveTo(sx, GY - 210); g.lineTo(sx, GY - 118); g.moveTo(sx - 46, GY - 164); g.lineTo(sx + 46, GY - 164); g.stroke();
      }
      else if (o.k === 'estante') this.propImg(g, 'assets/interior09/furniture/estante.webp', o.x, GY - 16, 96, 1);
      else if (o.k === 'tele') { this.propImg(g, 'assets/interior09/furniture/mesa.webp', o.x, GY - 16, 64, 1); this.propImg(g, 'assets/interior10/props/televisor_crt.webp', o.x, GY - 62, 46, 1); }
      else if (o.k === 'sofa') this.propImg(g, 'assets/interior09/furniture/sofa.webp', o.x, GY - 14, 62, 1);
      else if (o.k === 'mesa') { this.propImg(g, 'assets/interior09/furniture/mesa.webp', o.x, GY - 14, 72, 1); this.propImg(g, 'assets/interior10/props/radiocasete.webp', o.x, GY - 66, 24, 1); }
    },
    drawItem(g, k, x, y, rot, face, ground) {
      if (x < -40 || x > LW + 40) return;
      g.save(); g.translate(x, y);
      if (ground) { const b = Math.sin(performance.now() / 260) * 3; g.fillStyle = '#fde68a'; g.beginPath(); g.moveTo(-6, -46 + b); g.lineTo(6, -46 + b); g.lineTo(0, -38 + b); g.fill(); g.rotate(k === 'bat' ? 1.35 : 0); }
      else g.rotate(rot);
      if (k === 'bottle') { g.fillStyle = '#166534'; g.fillRect(-4, -20, 8, 20); g.fillRect(-2, -30, 4, 10); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-2, -18, 2, 12); }
      else if (k === 'stool') { g.fillStyle = '#92400e'; g.fillRect(-13, -26, 26, 6); g.strokeStyle = '#78350f'; g.lineWidth = 3; g.beginPath(); g.moveTo(-9, -20); g.lineTo(-12, 0); g.moveTo(9, -20); g.lineTo(12, 0); g.moveTo(0, -20); g.lineTo(0, 0); g.stroke(); }
      else { g.fillStyle = '#a16207'; g.fillRect(-3, -40, 6, 40); g.fillStyle = '#ca8a04'; g.fillRect(-4, -40, 8, 14); }
      g.restore();
    },
    drawFG(g) {   // primer plano, más rápido que la cámara: farolas, columnas y barandillas en sombra
      const S = this.S, par = 1.35, step = S.kind === 'calle' ? 420 : 360;
      g.save();
      const off = -((this.cam * par) % step) + step * 0.6;
      for (let x = off - step; x < LW + step; x += step) {
        if (S.kind === 'calle') {   // farola en primer plano, desenfocada
          g.fillStyle = 'rgba(10,8,14,0.78)'; g.fillRect(x, 70, 6, LH - 70); g.fillRect(x - 3, LH - 30, 12, 30);
          g.beginPath(); g.moveTo(x + 3, 72); g.quadraticCurveTo(x + 6, 52, x + 30, 54); g.lineWidth = 4; g.strokeStyle = 'rgba(10,8,14,0.78)'; g.stroke();
          const lg = g.createRadialGradient(x + 30, 60, 2, x + 30, 60, 46); lg.addColorStop(0, 'rgba(255,220,150,0.35)'); lg.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = lg; g.fillRect(x - 20, 10, 100, 100);
        } else if (S.kind === 'escalera') {   // barandilla en primer plano
          g.fillStyle = 'rgba(12,9,8,0.7)'; g.fillRect(x, GY - 6, 170, 5); for (let i = 0; i < 6; i++) g.fillRect(x + i * 33, GY - 4, 4, LH);
        } else {   // marco de puerta en primer plano, con bordes suaves
          const gr = g.createLinearGradient(x, 0, x + 22, 0); gr.addColorStop(0, 'rgba(10,7,6,0)'); gr.addColorStop(0.3, 'rgba(10,7,6,0.62)'); gr.addColorStop(0.7, 'rgba(10,7,6,0.62)'); gr.addColorStop(1, 'rgba(10,7,6,0)');
          g.fillStyle = gr; g.fillRect(x, 0, 22, LH);
        }
      }
      g.restore();
    },
    render() {
      const g = this.g, R = this.R, p = this.p, S = this.S;
      g.setTransform(R, 0, 0, R, 0, 0); g.imageSmoothingEnabled = true;
      if (this.shake > 0) g.translate(rnd(-1, 1) * this.shake, rnd(-1, 1) * this.shake * 0.6);
      this.drawBG(g);
      for (const it of this.items) this.drawItem(g, it.k, it.x - this.cam, GY - 4, 0, 1, true);
      // personajes ordenados (los KO detrás)
      const L = this.en.slice().sort((a, b) => (a.st === 'ko') - (b.st === 'ko')).reverse();
      for (const e of L) if (e.st === 'ko') this.drawChar(g, e.id, e, false);
      for (const e of L) if (e.st !== 'ko' && e !== p.grab) this.drawChar(g, e.id, e, false);
      this.drawChar(g, this.pid, p, true);
      if (p.weapon && p.st !== 'ko') { const A = p.atk, ang = A && A.w ? p.face * (-1.3 + 2.5 * clamp(A.t / A.end, 0, 1)) : p.face * 0.45; this.drawItem(g, p.weapon.k, p.x - this.cam + p.face * 22, GY + p.y - 72, ang, p.face, false); }
      for (const e of this.en) if (e.st === 'atk' && e.atk && e.atk.t < e.atk.a0 && e.hp > 0 && ((e.atk.t * 12) | 0) % 2 === 0) { const x = e.x - this.cam; g.fillStyle = '#ef4444'; g.font = 'bold 24px "Chakra Petch",sans-serif'; g.textAlign = 'center'; g.fillText('!', x, GY - 168); }
      if (p.grab) this.drawChar(g, p.grab.id, p.grab, false);
      for (const b of this.proj) { const i = im(b.img), x = b.x - this.cam, y = GY + b.y; g.save(); g.translate(x, y); g.rotate(b.rot * Math.sign(b.vx)); if (ok(i)) { const k = 18 / i.naturalHeight; g.drawImage(i, -i.naturalWidth * k / 2, -9, i.naturalWidth * k, 18); } else { g.fillStyle = '#166534'; g.fillRect(-4, -9, 8, 18); } g.restore(); }
      for (const f of this.fx) { const x = f.x - this.cam, y = GY + f.y, a = 1 - f.t / f.ttl; g.save(); g.globalAlpha = a; if (f.k === 'hit') { g.fillStyle = '#fff7cc'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 6 : 18 * (0.6 + f.t * 3), ang = i * Math.PI / 5; g.lineTo(x + Math.cos(ang) * r, y + Math.sin(ang) * r); } g.fill(); } else if (f.k === 'blk') { g.strokeStyle = '#93c5fd'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 14 + f.t * 40, 0, 7); g.stroke(); } else { g.fillStyle = '#86efac'; for (let i = 0; i < 6; i++) g.fillRect(x + Math.cos(i) * f.t * 60, y + Math.sin(i * 2) * f.t * 40, 3, 3); } g.restore(); }
      for (const f of this.fx) { const x = f.x - this.cam, y = GY + f.y, k = f.t / f.ttl; if (f.k === 'ring') { g.save(); g.globalAlpha = 1 - k; g.strokeStyle = '#fff'; g.lineWidth = 3 * (1 - k) + 1; g.beginPath(); g.arc(x, y, 8 + k * 30, 0, 7); g.stroke(); g.restore(); } else if (f.k === 'dust') { g.save(); g.globalAlpha = 0.5 * (1 - k); g.fillStyle = '#d6d3d1'; for (let i = -1; i <= 1; i += 2) { g.beginPath(); g.arc(x + i * (8 + k * 26), y - 4 - k * 6, 5 + k * 7, 0, 7); g.fill(); } g.restore(); } }
      this.drawFG(g);
      g.setTransform(R, 0, 0, R, 0, 0);
      this.hud(g);
      if (this.fade > 0) { g.fillStyle = `rgba(0,0,0,${clamp(1 - Math.abs(this.fade - 0.5) * 2, 0, 1)})`; g.fillRect(0, 0, LW, LH); }
    },
    hud(g) {
      const p = this.p, S = this.S;
      g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(0, 0, LW, 34);
      g.font = 'bold 14px "Chakra Petch",sans-serif'; g.textAlign = 'left'; g.fillStyle = '#fbbf24';
      const nm = ((PROTAGONISTS[Game.player.charIdx] || {}).name || 'TÚ').replace(/"/g, '');
      g.fillText(nm, 10, 13);
      g.fillStyle = '#3f1d1d'; g.fillRect(10, 17, 170, 8); g.fillStyle = p.hp / p.hpMax > 0.35 ? '#22c55e' : '#ef4444'; g.fillRect(10, 17, 170 * clamp(p.hp / p.hpMax, 0, 1), 8);
      g.fillStyle = '#1c1917'; g.fillRect(10, 27, 120, 4); g.fillStyle = '#f59e0b'; g.fillRect(10, 27, 120 * p.meter / 100, 4);
      g.textAlign = 'center'; g.fillStyle = '#e7e5e4'; g.font = 'bold 15px "Chakra Petch",sans-serif'; g.fillText(S.name, LW / 2, 14);
      g.font = '14px "Share Tech Mono",monospace'; g.fillStyle = '#a8a29e';
      g.fillText(S.boss ? 'ACABA CON EL TENIENTE' : (this.killed >= S.quota ? '➡ ADELANTE' : `ZETAS ${this.killed}/${S.quota}`), LW / 2, 28);
      g.textAlign = 'right'; g.font = 'bold 16px "Share Tech Mono",monospace'; g.fillStyle = this.time < 30 ? '#f87171' : '#fde68a'; g.fillText(`⏱ ${Math.ceil(this.time)}`, LW - 76, 15);
      g.fillStyle = '#e7e5e4'; g.font = '14px "Share Tech Mono",monospace'; g.fillText(String(this.score).padStart(6, '0'), LW - 76, 28);
      if (p.weapon) { g.textAlign = 'left'; g.fillStyle = '#fde68a'; g.font = 'bold 15px "Chakra Petch",sans-serif'; g.fillText(WP[p.weapon.k].n + ' ×' + p.weapon.uses, 10, 50); }
      if (this.combo > 1) { g.textAlign = 'left'; g.fillStyle = '#fbbf24'; g.font = 'bold 14px "Chakra Petch",sans-serif'; g.fillText(`${this.combo} GOLPES`, 196, 28); }
      if (!S.boss && this.killed >= S.quota && ((performance.now() / 300) | 0) % 2) { g.fillStyle = '#fde68a'; g.font = 'bold 26px "Chakra Petch",sans-serif'; g.textAlign = 'right'; g.fillText('➡', LW - 14, GY - 140); }
      if (this.boss && this.boss.hp > 0) { const b = this.boss; g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(LW / 2 - 150, LH - 26, 300, 18); g.fillStyle = '#7f1d1d'; g.fillRect(LW / 2 - 146, LH - 22, 292, 10); g.fillStyle = '#ef4444'; g.fillRect(LW / 2 - 146, LH - 22, 292 * clamp(b.hp / ETYPE.boss.hp, 0, 1), 10); g.fillStyle = '#fff'; g.font = 'bold 13px "Chakra Petch",sans-serif'; g.textAlign = 'center'; g.fillText('EL TENIENTE DE LOS ZETAS', LW / 2, LH - 29); }
      if (p.grab) { g.fillStyle = '#fde68a'; g.font = 'bold 16px "Chakra Petch",sans-serif'; g.textAlign = 'center'; g.fillText('¡MACHACA BOTONES! ' + '▮'.repeat(p.mash) + '▯'.repeat(Math.max(0, 7 - p.mash)), LW / 2, 56); }
      if (this.txt) { const t = this.txt, a = Math.min(1, (t.ttl - t.t) * 3); g.globalAlpha = a; g.textAlign = 'center'; g.font = 'bold 24px "Chakra Petch",sans-serif'; g.fillStyle = '#000'; g.fillText(t.txt, LW / 2 + 2, 112); g.fillStyle = t.col; g.fillText(t.txt, LW / 2, 110); g.globalAlpha = 1; }
    }
  };
  window.Vigilante = V;

  // ---------- la misión en el mapa: el piso franco de los Zetas en la Finca La Mina ----------
  const Mision = {
    done: 0, cd: 0, spot: null, tries: 0,
    req() { return true; },
    where() { if (this.spot) return this.spot; const b = Game.buildings.find(o => o.id === 'mina_balcones'); let x = b ? b.x + b.w / 2 : 2015, y = b ? b.y + b.h + 20 : 560; for (let d = 0; d < 200 && Game.collidesWorld(x, y, 14); d += 8) y += 8; return (this.spot = { x, y }); },
    offer() {
      const first = !this.done;
      openModal('🚪 EL PISO DE LOS ZETAS', `<p style="margin:0 0 8px">Los Zetas tienen un piso franco en la <b>Finca La Mina</b>, en tu propio barrio. Ahí guardan lo que Vargas les pagó por venderos.</p>
        <p style="margin:0 0 8px">Calle, escalera, pasillo y salón. Cada rellano, más Zetas. Al fondo, <b>El Teniente</b> con su cadena.</p>
        <p style="margin:0;font-size:12px;color:#a8a29e">👊 PUÑO · 🦶 PATADA · ⤴ SALTO · 🍾 LITRONA. Agachado: golpe bajo y esquivas lo alto. Si te agarran, machaca botones.<br>${first ? 'Recompensa: 1.500 PTA y mucha fama.' : 'Ya lo vaciaste una vez: lo que quede, unas 500 PTA.'}</p>`,
        `<button class="btn-84 btn-amber" onclick="closeModal();VigilanteMision.go()">👊 ENTRAR</button> <button class="btn-84 btn-blue" onclick="closeModal()">Ahora no</button>`);
    },
    go() {
      const P = Game.player; if (P.inVehicle) return;
      V.start({ onEnd: (win, info) => {
        const G = Game, P = G.player;
        if (win) {
          const pay = this.done ? 500 : 1500; P.pelas += pay; G.addRespect(this.done ? 30 : 100); if (typeof Fama !== 'undefined') Fama.add(this.done ? 3 : 10, 'el piso de los Zetas');
          this.done++; this.cd = 180; AudioEngine.playCash();
          openModal('🏆 PISO LIMPIO', `<p style="margin:0 0 8px">${this.done === 1 ? 'Debajo del colchón del Teniente, un sobre con el membrete de la Jefatura: el pago de Vargas a los Zetas. Ahora es tuyo.' : 'Los Zetas habían vuelto a llenar la nevera. Ya no.'}</p><p style="margin:0;font-size:13px;color:#a8a29e">+${pay} PTA · ${info.ko} Zetas al suelo · ${info.score} puntos</p>`, `<button class="btn-84 btn-green" onclick="closeModal()">▶ SEGUIR</button>`);
          try { G.stat('pisosZetas'); G.saveGame(true); } catch (e) { }
        } else { this.cd = 30; showToast('🤕 Te han echado del piso de los Zetas. Cúrate y vuelve'); }
      } });
    }
  };
  window.VigilanteMision = Mision;

  const boot = () => {
    if (typeof Game === 'undefined' || !Game.update || typeof V5 === 'undefined' || typeof CharArt === 'undefined') return setTimeout(boot, 300);
    const w = (o, k, fn) => { const f = o[k]; o[k] = function (...a) { return fn.call(this, f, ...a); }; };
    w(Game, 'update', function (o, dt) { if (V.on) return; return o.call(this, dt); });
    w(Game, 'render', function (o, ...a) { if (V.on) return; return o.apply(this, a); });
    w(V5, 'update', function (o, dt) { o.call(this, dt); if (Mision.cd > 0) Mision.cd -= dt; });
    w(V5, 'context', function (o) {
      const r = o.call(this); if (r) return r;
      const P = Game.player; if (P.inVehicle || !Mision.req()) return null;
      const s = Mision.where(); if (Math.hypot(P.x - s.x, P.y - s.y) > 60) return null;
      if (Mision.cd > 0) return { type: 'v5', icon: '⏳', label: 'PISO\nZETAS', border: '#78716c', bg: 'rgba(30,20,10,0.9)', run: () => showToast(`🚪 Hay jaleo en el piso. Vuelve en ${Math.ceil(Mision.cd)} s`) };
      return { type: 'v5', icon: '🚪', label: 'PISO\nZETAS', border: '#f87171', bg: 'rgba(127,29,29,0.92)', run: () => Mision.offer() };
    });
    w(V5, 'renderWorld', function (o, ctx) {
      o.call(this, ctx); if (!Mision.req()) return;
      const s = Mision.where(), G = Game, pu = 0.5 + 0.5 * Math.sin(G.tick * 4);
      ctx.save(); ctx.strokeStyle = Mision.cd > 0 ? '#78716c' : '#f87171'; ctx.globalAlpha = 0.5 + 0.4 * pu; ctx.lineWidth = 3; ctx.setLineDash([7, 5]); ctx.lineDashOffset = -G.tick * 16; ctx.beginPath(); ctx.arc(s.x, s.y, 30 + pu * 4, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
      ctx.font = 'bold 11px "Share Tech Mono", monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#000'; ctx.fillText('PISO DE LOS ZETAS', s.x + 1, s.y - 37); ctx.fillStyle = '#f87171'; ctx.fillText('PISO DE LOS ZETAS', s.x, s.y - 38);
      ctx.font = '18px sans-serif'; ctx.fillText('🚪', s.x, s.y - 52 + Math.sin(G.tick * 3) * 3); ctx.restore();
    });
    w(Game, 'saveExtra', function (o) { const r = o.call(this) || {}; r.vigil = { d: Mision.done }; return r; });
    w(Game, 'loadExtra', function (o, e) { o.call(this, e); Mision.done = (e && e.vigil && e.vigil.d) || 0; });
    w(Game, 'init', function (o, ...a) { Mision.done = 0; Mision.cd = 0; Mision.spot = null; return o.apply(this, a); });
  };
  boot();
})();
