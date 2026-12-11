/* ===== PELEA DE BANDAS (estilo yo-contra-el-barrio, vista cenital) =====
   Pantalla propia: un descampado cerrado, sin tráfico ni ciudad. Tú y tu banda contra oleadas de la banda rival,
   con jefe en la última. Se pausa el mundo mientras dura.
   Controles: joystick (WASD) · PEGAR (J, combo de 3) · ESQUIVA (K) · PODER (I): LITRONAZO; con la barra llena, RUMBA DE HOSTIAS.
   Armas en el suelo (palo, botella, cadena) se cogen al pasar por encima; el bocata cura.
   API: Arena.start({ waves, boss, onEnd(win, info) }) · Arena.on
   Entradas: defender una esquina atacada (Guerra), la mesa de la banda en el bar (Bar), o Arena.start() a mano. */
(function () {
  'use strict';
  const AW = 1000, AH = 640;
  const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = (a) => a[(Math.random() * a.length) | 0];
  const sfx = (f, t, d, v, s) => { try { AudioEngine.playOneShot(f, t, d, v, s); } catch (e) { } };
  const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  // obstáculos (rectángulos y círculos)
  const OBS = [{ r: [430, 250, 130, 64] }, { c: [200, 470, 18] }, { c: [790, 170, 18] }, { c: [820, 480, 18] }, { r: [120, 150, 70, 36] }];
  const FIRE = [[200, 470], [790, 170], [820, 480]];
  const WPN = { palo: { range: 50, dmg: 6, uses: 14, col: '#92400e', len: 30 }, botella: { range: 36, dmg: 12, uses: 3, col: '#166534', len: 14 }, cadena: { range: 62, dmg: 4, uses: 12, col: '#9ca3af', len: 34, wide: 1 } };
  const ETYPE = {
    macarra: { hp: 42, dmg: 7, sp: 72, npc: [8, 9, 10, 11] },
    gordo: { hp: 80, dmg: 11, sp: 52, npc: [11], wind: 0.6 },
    rapido: { hp: 30, dmg: 5, sp: 105, npc: [9, 10], wind: 0.32 },
    lanzador: { hp: 34, dmg: 8, sp: 66, npc: [8], throw: 1 }
  };

  const Arena = {
    on: false, el: null, cv: null, g: null, keys: {}, btn: {}, prev: {}, stick: { x: 0, y: 0, id: null },
    start(cfg) {
      if (this.on || (window.Lucha && Lucha.on)) return false; this.cfg = cfg || {}; this.on = true; this.build();
      const G = Game, P = G.player, id = CharArt.crewIdOf(P.charIdx);
      this.pl = { team: 'p', crewId: id, x: AW / 2, y: AH - 90, angle: -Math.PI / 2, walkPhase: 0, hp: Math.max(60, P.hp), hpMax: P.maxHp, meter: 20, combo: 0, comboT: 0, atkT: 0, attackCd: 0, stun: 0, inv: 0, roll: 0, rollCd: 0, wpn: null, down: 0 };
      this.allies = []; const ids = (typeof Banda !== 'undefined') ? Banda.active() : [];
      ids.forEach((aid, i) => { const d = Banda.DEF[aid], c = Banda.m[aid]; this.allies.push({ team: 'a', id: aid, story: aid, name: d.name, x: AW / 2 - 60 + i * 60, y: AH - 60, angle: -Math.PI / 2, walkPhase: 0, hp: Math.max(40, Math.round((c.hp || d.hp) * 0.7)), hpMax: Math.round(d.hp * 0.7), dmg: Math.round(d.dmg * 0.45), cd: d.cd * 0.9, t: 0, stun: 0, down: 0 }); });
      this.en = []; this.proj = []; this.fx = []; this.items = []; this.wave = 0; this.pend = 0; this.waitW = 0; this.nW = this.cfg.waves || 3; this.t = 0; this.txt = null; this.done = 0; this.stats = { ko: 0 };
      this.stars = (typeof Fama !== 'undefined') ? Fama.stars() : 0;
      this.items.push({ k: 'palo', x: 320, y: 420 }, { k: 'botella', x: 680, y: 380 }, { k: 'cadena', x: 520, y: 520 });
      this.cam = { x: this.pl.x, y: this.pl.y }; this.bgC = null;
      this.el.style.display = 'block'; this.fit(); this.keys = {}; this.btn = {}; this.prev = {}; this.last = performance.now();
      this.say(this.cfg.title || 'PELEA DE BANDAS', '#fbbf24', 1.6); setTimeout(() => this.nextWave(), 1600);
      requestAnimationFrame(t => this.loop(t)); return true;
    },
    finish(win) {
      if (!this.on) return; this.on = false; this.el.style.display = 'none';
      const G = Game, P = G.player; P.hp = clamp(Math.round(this.pl.hp), win ? 20 : 15, P.maxHp);
      const downs = this.allies.filter(a => a.hp <= 0).map(a => a.id);
      if (typeof Banda !== 'undefined') downs.forEach(id => { try { Banda.hurt(id, 99999); } catch (e) { } });
      try { if (this.cfg.onEnd) this.cfg.onEnd(win, { ko: this.stats.ko, downs, waves: this.wave }); } catch (e) { console.error(e); }
      try { G.updateHud(); } catch (e) { }
    },
    build() {
      if (this.el) return;
      const st = document.createElement('style');
      st.textContent = `#arena{position:fixed;inset:0;z-index:100000;background:#000;display:none;touch-action:none;user-select:none;-webkit-user-select:none}
#arena canvas{position:absolute;left:0;top:0}
#arena .as{position:absolute;left:18px;bottom:18px;width:124px;height:124px;border-radius:50%;border:2px solid rgba(255,183,3,.55);background:rgba(20,18,22,.55);box-shadow:inset 0 0 14px rgba(0,0,0,.7)}
#arena .as i{position:absolute;left:50%;top:50%;width:50px;height:50px;margin:-25px 0 0 -25px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ffd166,#b45309);border:2px solid #fff3db;box-shadow:0 4px 10px rgba(0,0,0,.75)}
#arena .ab{position:absolute;border:2px solid #c28b44;background:rgba(24,21,19,.86);color:#fff4de;box-shadow:0 4px 10px rgba(0,0,0,.75);border-radius:50%;font:bold 12px "Chakra Petch",sans-serif;display:flex;align-items:center;justify-content:center;flex-direction:column;line-height:1.05;text-align:center}
#arena .ab.on{transform:scale(.92);filter:brightness(1.35)}
#arena .ax{position:absolute;top:8px;right:8px;border:1px solid #78716c;background:rgba(0,0,0,.6);color:#d6d3d1;border-radius:8px;padding:5px 9px;font:12px "Share Tech Mono",monospace}
#arena.desk .as,#arena.desk .ab{display:none}`;
      document.head.appendChild(st);
      const el = document.createElement('div'); el.id = 'arena';
      el.innerHTML = `<canvas></canvas><div class="as"><i></i></div>
<div class="ab" data-k="hit" style="right:22px;bottom:30px;width:92px;height:92px">👊<br>PEGAR</div>
<div class="ab" data-k="roll" style="right:126px;bottom:18px;width:64px;height:64px;border-color:#60a5fa;color:#bfdbfe">💨<br>ESQUIVA</div>
<div class="ab" data-k="power" style="right:40px;bottom:134px;width:70px;height:70px;border-color:#f87171;color:#fecaca">🍾<br>PODER</div>
<button class="ax">🏳 HUIR</button>`;
      document.body.appendChild(el); this.el = el; this.cv = el.querySelector('canvas'); this.g = this.cv.getContext('2d');
      el.querySelector('.ax').addEventListener('click', () => { if (confirm('¿Huir? Cuenta como derrota.')) this.finish(false); });
      el.querySelectorAll('.ab').forEach(b => { const k = b.dataset.k; const on = (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { } this.btn[k] = true; b.classList.add('on'); }, off = () => { this.btn[k] = false; b.classList.remove('on'); }; b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off); });
      const sk = el.querySelector('.as'), kn = sk.querySelector('i'), S = this.stick;
      const mv = (e) => { const r = sk.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let dx = (e.clientX - cx) / (r.width / 2), dy = (e.clientY - cy) / (r.height / 2); const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; } S.x = dx; S.y = dy; kn.style.transform = `translate(${dx * 38}px,${dy * 38}px)`; };
      sk.addEventListener('pointerdown', e => { e.preventDefault(); S.id = e.pointerId; try { sk.setPointerCapture(e.pointerId); } catch (x) { } mv(e); });
      sk.addEventListener('pointermove', e => { if (S.id === e.pointerId) mv(e); });
      const up = () => { S.id = null; S.x = S.y = 0; kn.style.transform = ''; }; sk.addEventListener('pointerup', up); sk.addEventListener('pointercancel', up);
      const KM = { KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyJ: 'hit', Space: 'hit', KeyK: 'roll', ShiftLeft: 'roll', KeyI: 'power', KeyL: 'power', KeyU: 'power' };
      window.addEventListener('keydown', e => { if (!this.on) return; const k = KM[e.code]; if (k) { this.keys[k] = true; e.preventDefault(); } e.stopImmediatePropagation(); }, true);
      window.addEventListener('keyup', e => { if (!this.on) return; const k = KM[e.code]; if (k) this.keys[k] = false; e.stopImmediatePropagation(); }, true);
      window.addEventListener('resize', () => { if (this.on) this.fit(); });
    },
    fit() {
      const vw = window.innerWidth, vh = window.innerHeight, dpr = Math.min(2.5, window.devicePixelRatio || 1), touch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
      this.el.classList.toggle('desk', !touch);
      this.cv.style.width = vw + 'px'; this.cv.style.height = vh + 'px'; this.cv.width = Math.round(vw * dpr); this.cv.height = Math.round(vh * dpr);
      this.dpr = dpr; this.vw = vw; this.vh = vh; this.Z = Math.max(Math.min(vw / (touch ? 440 : 700), vh / (touch ? 380 : 440)), vh / (AH + 40));
    },
    inp(k) { return !!(this.keys[k] || this.btn[k]); }, pressed(k) { return this.inp(k) && !this.prev[k]; },
    say(txt, col, ttl) { this.txt = { txt, col, t: 0, ttl: ttl || 1.4 }; },
    loop(t) {
      if (!this.on) return; let dt = Math.min(0.05, (t - this.last) / 1000 || 0.016); this.last = t;
      if (this.stop > 0) { this.stop -= dt; dt *= 0.1; }
      this.update(dt); this.render(); ['hit', 'roll', 'power'].forEach(k => this.prev[k] = this.inp(k));
      requestAnimationFrame(tt => this.loop(tt));
    },
    // ---------- oleadas ----------
    nextWave() {
      if (!this.on) return; this.wave++; const last = this.wave === this.nW, n = 2 + this.wave + Math.min(3, this.allies.length) + Math.min(2, this.stars >> 1);
      this.say(last && this.cfg.boss !== false ? 'ÚLTIMA OLEADA: ¡EL TENIENTE!' : 'OLEADA ' + this.wave + ' / ' + this.nW, '#f87171', 1.6);
      const types = ['macarra', 'macarra', 'rapido', 'gordo', 'lanzador'];
      const boss = last && this.cfg.boss !== false; this.pend += n + (boss ? 1 : 0);
      for (let i = 0; i < n; i++) setTimeout(() => this.spawn(this.wave === 1 && i < 2 ? 'macarra' : pick(types)), 300 + i * 450);
      if (boss) setTimeout(() => this.spawn('boss'), 1600);
      if (this.wave > 1) this.items.push({ k: 'bocata', x: rnd(200, 800), y: rnd(200, 520) }, { k: pick(['palo', 'botella', 'cadena']), x: rnd(150, 850), y: rnd(150, 560) });
    },
    spawn(type) {
      this.pend = Math.max(0, this.pend - 1); if (!this.on) return; const side = (Math.random() * 3) | 0, x = side === 0 ? rnd(80, AW - 80) : side === 1 ? 46 : AW - 46, y = side === 0 ? 46 : rnd(80, AH - 200);
      const mul = 1 + this.stars * 0.08;
      if (type === 'boss') { this.en.push({ team: 'e', boss: 1, story: 'rival', name: 'EL TENIENTE', x: AW / 2, y: 30, angle: Math.PI / 2, walkPhase: 0, hp: Math.round(260 * mul), hpMax: Math.round(260 * mul), dmg: 14, sp: 70, st: 'app', t: 0, stun: 0, down: 0, charge: 4, spin: 7 }); this.en[this.en.length - 1].y = 50; return; }
      const T = ETYPE[type]; this.en.push({ team: 'e', type, x, y, angle: Math.atan2(this.pl.y - y, this.pl.x - x), walkPhase: 0, hp: Math.round(T.hp * mul), hpMax: Math.round(T.hp * mul), dmg: T.dmg, sp: T.sp, wind: T.wind || 0.45, thr: T.throw, _nr: pick(T.npc), st: 'app', t: 0, stun: 0, down: 0, orb: rnd(0, 6.28), hits: 0, tcd: rnd(1.5, 3) });
    },
    // ---------- física ----------
    solid(x, y, r) { if (x < 24 + r || x > AW - 24 - r || y < 24 + r || y > AH - 24 - r) return true; for (const o of OBS) { if (o.r) { const [ox, oy, w, h] = o.r; if (x + r > ox && x - r < ox + w && y + r > oy && y - r < oy + h) return true; } else { const [cx, cy, cr] = o.c; if (Math.hypot(x - cx, y - cy) < cr + r) return true; } } return false; },
    move(o, dx, dy, r) { r = r || 9; const nx = o.x + dx, ny = o.y + dy; if (!this.solid(nx, o.y, r)) o.x = nx; if (!this.solid(o.x, ny, r)) o.y = ny; },
    sep() { const all = [this.pl].concat(this.allies, this.en).filter(o => o.hp > 0); for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const a = all[i], b = all[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, m = (a.boss || b.boss) ? 30 : 20; if (d < m) { const p = (m - d) / 2, ux = dx / d, uy = dy / d; this.move(a, -ux * p, -uy * p); this.move(b, ux * p, uy * p); } } },
    // ---------- daño ----------
    dmg(o, n, from, kd) {
      if (o.hp <= 0 || o.inv > 0) return false; o.hp -= n; o.stun = kd ? 0.7 : 0.28; o.st = o.team === 'e' ? 'hurt' : o.st;
      const a = Math.atan2(o.y - from.y, o.x - from.x), k = kd ? 26 : 10; this.move(o, Math.cos(a) * k, Math.sin(a) * k, 9); if (kd) o.down = 0.8;
      this.fx.push({ k: 'spark', x: o.x, y: o.y - 22, t: 0, ttl: 0.25, col: n >= 12 ? '#fde047' : '#fff' }); if (n >= 10) this.fx.push({ k: 'word', x: o.x, y: o.y - 46, txt: pick(['¡PAM!', '¡ZAS!', '¡HOSTIÓN!', '¡TOMA!']), t: 0, ttl: 0.6 });
      this.fx.push({ k: 'num', x: o.x + rnd(-6, 6), y: o.y - 34, txt: '-' + Math.round(n), t: 0, ttl: 0.6, col: o.team === 'e' ? '#fde68a' : '#f87171' });
      sfx(n >= 12 ? 80 : 140, 'square', 0.08, 0.05, 50); this.stop = n >= 12 ? 0.06 : 0.025;
      if (o.hp <= 0) { o.hp = 0; o.down = 99; if (o.team === 'e') { this.stats.ko++; this.pl.meter = Math.min(100, this.pl.meter + 6); if (o.boss) { this.say('¡TENIENTE K.O.!', '#fbbf24', 1.6); this.stop = 0.4; } if (Math.random() < 0.18) this.items.push({ k: Math.random() < 0.5 ? 'bocata' : pick(['palo', 'botella']), x: o.x, y: o.y }); } else if (o.team === 'a') { this.say(o.name + ' CAE', '#f87171', 1.2); } }
      return true;
    },
    // ---------- bucle ----------
    update(dt) {
      this.t += dt; if (this.txt) { this.txt.t += dt; if (this.txt.t > this.txt.ttl) this.txt = null; }
      this.fx = this.fx.filter(f => (f.t += dt) < f.ttl);
      const p = this.pl;
      if (this.done) { this.done -= dt; if (this.done <= 0) this.finish(this.won); return; }
      this.player(p, dt);
      this.allies.forEach(a => this.ally(a, dt));
      this.en.forEach(e => this.enemy(e, dt));
      this.projTick(dt); this.sep();
      // recoger cosas
      this.items = this.items.filter(it => { if (Math.hypot(it.x - p.x, it.y - p.y) > 20) return true; if (it.k === 'bocata') { if (p.hp >= p.hpMax) return true; p.hp = Math.min(p.hpMax, p.hp + 30); this.fx.push({ k: 'num', x: p.x, y: p.y - 40, txt: '+30', t: 0, ttl: 0.8, col: '#4ade80' }); sfx(660, 'triangle', 0.15, 0.04, 990); return false; } if (p.wpn) return true; p.wpn = { k: it.k, uses: WPN[it.k].uses }; this.fx.push({ k: 'word', x: p.x, y: p.y - 46, txt: it.k.toUpperCase(), t: 0, ttl: 0.8 }); sfx(500, 'triangle', 0.08, 0.04, 700); return false; });
      // fin de oleada / partida
      if (p.hp <= 0 && !this.done) { this.won = false; this.done = 2; this.say('TE HAN MOLIDO A PALOS', '#f87171', 2); return; }
      if (this.wave > 0 && !this.en.some(e => e.hp > 0) && !this.spawning()) {
        this.en = [];
        if (this.wave >= this.nW) { if (!this.done) { this.won = true; this.done = 2.2; this.say('¡EL DESCAMPADO ES VUESTRO!', '#4ade80', 2.2); sfx(520, 'triangle', 0.6, 0.06, 1040); } }
        else if (!this.waitW) { this.waitW = 1; setTimeout(() => { this.waitW = 0; this.nextWave(); }, 1400); }
      }
      // cámara
      const Z = this.Z, hw = this.vw / 2 / Z, hh = this.vh / 2 / Z;
      this.cam.x += (clamp(p.x, Math.min(hw, AW / 2), Math.max(AW - hw, AW / 2)) - this.cam.x) * Math.min(1, dt * 6);
      this.cam.y += (clamp(p.y, Math.min(hh, AH / 2), Math.max(AH - hh, AH / 2)) - this.cam.y) * Math.min(1, dt * 6);
    },
    spawning() { return this.pend > 0 || this.waitW; },
    player(p, dt) {
      p.stun = Math.max(0, p.stun - dt); p.inv = Math.max(0, p.inv - dt); p.attackCd = Math.max(0, p.attackCd - dt); p.comboT -= dt; p.rollCd -= dt; p.atkT -= dt;
      if (p.hp <= 0) return; if (p.down > 0) { p.down -= dt; return; }
      let dx = this.stick.x, dy = this.stick.y; if (this.inp('left')) dx -= 1; if (this.inp('right')) dx += 1; if (this.inp('up')) dy -= 1; if (this.inp('down')) dy += 1;
      const m = Math.hypot(dx, dy);
      if (p.roll > 0) { p.roll -= dt; this.move(p, Math.cos(p.angle) * 330 * dt, Math.sin(p.angle) * 330 * dt); return; }
      if (p.stun > 0) return;
      if (m > 0.15 && p.atkT <= 0) { const k = Math.min(1, m) / m; p.angle = Math.atan2(dy, dx); this.move(p, dx * k * 150 * dt, dy * k * 150 * dt); p.walkPhase += dt * 8; }
      else if (m > 0.15) p.angle = Math.atan2(dy, dx);
      if (this.pressed('roll') && p.rollCd <= 0) { p.roll = 0.24; p.inv = 0.3; p.rollCd = 0.6; if (m > 0.15) p.angle = Math.atan2(dy, dx); sfx(240, 'triangle', 0.1, 0.03, 120); return; }
      if (this.pressed('power')) {
        if (p.meter >= 100) { p.meter = 0; this.say('RUMBA DE HOSTIAS', '#fde047', 1); this.rumba(p); return; }
        if (p.meter >= 35) { p.meter -= 35; this.say('LITRONAZO', '#fde047', 0.8); this.proj.push({ x: p.x + Math.cos(p.angle) * 16, y: p.y + Math.sin(p.angle) * 16, vx: Math.cos(p.angle) * 380, vy: Math.sin(p.angle) * 380, t: 0, from: p, dmg: 20, area: 34 }); p.attackCd = 0.35; sfx(700, 'square', 0.12, 0.02, 300); return; }
        this.fx.push({ k: 'word', x: p.x, y: p.y - 46, txt: 'FALTA MALA LECHE', t: 0, ttl: 0.7 });
      }
      if (this.pressed('hit') && p.atkT <= 0) {
        // apuntar al enemigo más cercano por delante
        let best = null, bd = 90; for (const e of this.en) { if (e.hp <= 0) continue; const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < bd) { bd = d; best = e; } } if (best && bd < 80) p.angle = Math.atan2(best.y - p.y, best.x - p.x);
        p.combo = p.comboT > 0 ? (p.combo % 3) + 1 : 1; p.comboT = 0.55; p.atkT = p.combo === 3 ? 0.32 : 0.2; p.attackCd = 0.3;
        const W = p.wpn ? WPN[p.wpn.k] : null, range = W ? W.range : 34, arc = W && W.wide ? 1.4 : 1.0, base = p.combo === 3 ? 13 : 8, dmg = base + (W ? W.dmg : 0); let hit = 0;
        for (const e of this.en) { if (e.hp <= 0) continue; const d = Math.hypot(e.x - p.x, e.y - p.y), a = Math.atan2(e.y - p.y, e.x - p.x); if (d < range + (e.boss ? 14 : 8) && Math.abs(angDiff(a, p.angle)) < arc) { if (this.dmg(e, dmg, p, p.combo === 3)) hit++; } }
        if (hit) { p.meter = Math.min(100, p.meter + 4 * hit); if (W) { p.wpn.uses--; if (p.wpn.uses <= 0) { if (p.wpn.k === 'botella') this.glass(p.x + Math.cos(p.angle) * 20, p.y + Math.sin(p.angle) * 20); this.fx.push({ k: 'word', x: p.x, y: p.y - 46, txt: 'SE ROMPE', t: 0, ttl: 0.7 }); p.wpn = null; } } }
        this.fx.push({ k: 'swing', x: p.x, y: p.y, a: p.angle, r: range, t: 0, ttl: 0.16, w: W });
        sfx(hit ? 160 : 300, 'triangle', 0.06, 0.03, 120);
      }
    },
    rumba(p) { this.fx.push({ k: 'ring', x: p.x, y: p.y, t: 0, ttl: 0.5 }); this.stop = 0.15; for (const e of this.en) { if (e.hp > 0 && Math.hypot(e.x - p.x, e.y - p.y) < 110) this.dmg(e, 26, p, true); } p.inv = 0.6; sfx(120, 'sawtooth', 0.5, 0.07, 40); },
    ally(a, dt) {
      a.stun = Math.max(0, a.stun - dt); a.t -= dt; a.attackCd = Math.max(0, (a.attackCd || 0) - dt); a.mv = false;
      if (a.hp <= 0 || a.stun > 0) return; if (a.down > 0) { a.down -= dt; return; }
      let best = null, bd = 1e9; for (const e of this.en) { if (e.hp <= 0) continue; const d = Math.hypot(e.x - a.x, e.y - a.y); if (d < bd) { bd = d; best = e; } }
      if (!best) { const d = Math.hypot(this.pl.x - a.x, this.pl.y - a.y); if (d > 60) { a.angle = Math.atan2(this.pl.y - a.y, this.pl.x - a.x); this.move(a, Math.cos(a.angle) * 110 * dt, Math.sin(a.angle) * 110 * dt); a.mv = true; } return; }
      a.angle = Math.atan2(best.y - a.y, best.x - a.x);
      if (bd > 30) { this.move(a, Math.cos(a.angle) * 118 * dt, Math.sin(a.angle) * 118 * dt); a.mv = true; }
      else if (a.t <= 0) { a.t = a.cd * rnd(0.8, 1.2); a.attackCd = 0.3; this.dmg(best, a.dmg * (best.boss ? 0.7 : 1), a, Math.random() < 0.2); }
    },
    target(e) { const c = [this.pl].concat(this.allies).filter(o => o.hp > 0); let best = this.pl, bd = 1e9; for (const o of c) { const d = Math.hypot(o.x - e.x, o.y - e.y) * (o === this.pl ? 0.8 : 1); if (d < bd) { bd = d; best = o; } } return best; },
    enemy(e, dt) {
      e.stun = Math.max(0, e.stun - dt); e.t -= dt; e.mv = false; e.attackCd = Math.max(0, (e.attackCd || 0) - dt);
      if (e.hp <= 0) return; if (e.down > 0) { e.down -= dt; return; } if (e.stun > 0) return;
      const tg = this.target(e), dx = tg.x - e.x, dy = tg.y - e.y, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      if (e.boss) return this.boss(e, tg, d, a, dt);
      if (e.st === 'wind') { e.angle = a; if (e.t <= 0) { e.st = 'rec'; e.t = 0.5; e.attackCd = 0.3; if (d < 40 && tg.inv <= 0) this.dmg(tg, e.dmg, e, false); else this.fx.push({ k: 'swing', x: e.x, y: e.y, a: e.angle, r: 34, t: 0, ttl: 0.14 }); sfx(260, 'triangle', 0.05, 0.02, 150); } return; }
      if (e.st === 'rec') { if (e.t <= 0) e.st = 'app'; return; }
      // lanzador: tira botellas desde lejos
      if (e.thr) { e.tcd -= dt; if (e.tcd <= 0 && d < 300 && d > 90) { e.tcd = rnd(2.4, 3.6); e.angle = a; e.attackCd = 0.35; this.proj.push({ x: e.x, y: e.y, vx: Math.cos(a) * 240, vy: Math.sin(a) * 240, t: 0, from: e, dmg: e.dmg, area: 16, enemy: 1 }); return; } }
      // turnos: como mucho 2 atacando a la vez
      const atk = this.en.filter(o => o.hp > 0 && !o.boss && (o.st === 'wind' || o.tok)).length;
      if (!e.tok && atk < 2 && Math.random() < dt * 1.2) e.tok = 1;
      if (e.tok && d < 34) { e.st = 'wind'; e.t = e.wind * (1 - this.stars * 0.04); e.tok = 0; e.angle = a; return; }
      let tx, ty;
      if (e.tok) { tx = tg.x; ty = tg.y; } else { e.orb += dt * 0.5; const R = e.thr ? 170 : 85; tx = tg.x + Math.cos(e.orb) * R; ty = tg.y + Math.sin(e.orb) * R; }
      const ta = Math.atan2(ty - e.y, tx - e.x), td = Math.hypot(tx - e.x, ty - e.y);
      if (td > 6) { this.move(e, Math.cos(ta) * e.sp * dt, Math.sin(ta) * e.sp * dt); e.mv = true; }
      e.angle = e.tok || d < 140 ? a : ta;
    },
    boss(e, tg, d, a, dt) {
      e.charge -= dt; e.spin -= dt;
      if (e.st === 'chg') { this.move(e, Math.cos(e.ca) * 330 * dt, Math.sin(e.ca) * 330 * dt, 12); e.mv = true; e.angle = e.ca; [this.pl].concat(this.allies).forEach(o => { if (o.hp > 0 && !o._hb && Math.hypot(o.x - e.x, o.y - e.y) < 30) { o._hb = 1; this.dmg(o, e.dmg + 4, e, true); } }); if (e.t <= 0) { e.st = 'rec'; e.t = 0.8; [this.pl].concat(this.allies).forEach(o => o._hb = 0); } return; }
      if (e.st === 'aim') { e.angle = e.ca; if (e.t <= 0) { e.st = 'chg'; e.t = 0.55; sfx(180, 'sawtooth', 0.3, 0.05, 90); } return; }
      if (e.st === 'spinW') { if (e.t <= 0) { e.st = 'rec'; e.t = 0.7; e.attackCd = 0.4; this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, ttl: 0.4, col: '#f87171' }); [this.pl].concat(this.allies).forEach(o => { if (o.hp > 0 && o.inv <= 0 && Math.hypot(o.x - e.x, o.y - e.y) < 78) this.dmg(o, e.dmg, e, true); }); sfx(300, 'sawtooth', 0.2, 0.05, 120); } return; }
      if (e.st === 'wind') { e.angle = a; if (e.t <= 0) { e.st = 'rec'; e.t = 0.45; e.attackCd = 0.3; if (d < 46 && tg.inv <= 0) this.dmg(tg, e.dmg, e, Math.random() < 0.4); } return; }
      if (e.st === 'rec') { if (e.t <= 0) e.st = 'app'; return; }
      if (e.spin <= 0 && d < 90) { e.spin = rnd(6, 9); e.st = 'spinW'; e.t = 0.8; this.say('¡CADENAZO!', '#f87171', 0.7); return; }
      if (e.charge <= 0 && d > 120) { e.charge = rnd(5, 8); e.st = 'aim'; e.t = 0.7; e.ca = a; this.say('¡EMBESTIDA!', '#f87171', 0.7); return; }
      if (d < 40) { e.st = 'wind'; e.t = 0.42; return; }
      e.angle = a; this.move(e, Math.cos(a) * e.sp * dt, Math.sin(a) * e.sp * dt, 12); e.mv = true;
    },
    projTick(dt) {
      for (const q of this.proj) {
        q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt;
        const targets = q.enemy ? [this.pl].concat(this.allies) : this.en;
        let boom = this.solid(q.x, q.y, 2) || q.t > 1.2;
        for (const o of targets) if (o.hp > 0 && Math.hypot(o.x - q.x, o.y - q.y) < 16) boom = true;
        if (boom) { q.dead = 1; this.glass(q.x, q.y); for (const o of targets) if (o.hp > 0 && Math.hypot(o.x - q.x, o.y - q.y) < q.area + 10) this.dmg(o, q.dmg, q.from, !q.enemy); if (!q.enemy) this.fx.push({ k: 'ring', x: q.x, y: q.y, t: 0, ttl: 0.3, col: '#86efac', r: q.area }); }
      }
      this.proj = this.proj.filter(q => !q.dead);
    },
    glass(x, y) { for (let i = 0; i < 8; i++) this.fx.push({ k: 'shard', x, y, vx: rnd(-120, 120), vy: rnd(-120, 120), t: 0, ttl: 0.5 }); sfx(1400, 'triangle', 0.12, 0.03, 2400); },
    // ---------- dibujo ----------
    bg() {
      if (this.bgC) return this.bgC; const S = 2, c = document.createElement('canvas'); c.width = AW * S; c.height = AH * S; const x = c.getContext('2d'); x.scale(S, S);
      x.fillStyle = '#5b4a36'; x.fillRect(0, 0, AW, AH);
      let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 900; i++) { x.fillStyle = ['rgba(60,45,30,.35)', 'rgba(120,100,70,.25)', 'rgba(80,70,50,.3)', 'rgba(40,30,20,.25)'][i % 4]; x.beginPath(); x.ellipse(r() * AW, r() * AH, 4 + r() * 26, 3 + r() * 16, r() * 3, 0, 7); x.fill(); }
      for (let i = 0; i < 140; i++) { x.fillStyle = r() < 0.5 ? '#3f6212' : '#4d7c0f'; const gx = r() < 0.5 ? r() * 80 + 20 : AW - 100 + r() * 80, gy = r() * AH; for (let k = 0; k < 5; k++) x.fillRect(gx + r() * 10, gy + r() * 6, 1.5, -4 - r() * 6); }
      x.strokeStyle = 'rgba(30,22,15,.35)'; x.lineWidth = 7; [[150, 600, 400, 180, 900, 300], [60, 100, 500, 420, 960, 560]].forEach(([a, b, c1, d, e, f]) => { x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(c1, d, e, f); x.stroke(); x.beginPath(); x.moveTo(a + 16, b + 4); x.quadraticCurveTo(c1 + 16, d + 4, e + 16, f + 4); x.stroke(); });
      [[300, 330, 50, 22], [700, 520, 60, 26], [600, 140, 40, 18]].forEach(([px, py, w, h]) => { x.fillStyle = 'rgba(40,55,70,.65)'; x.beginPath(); x.ellipse(px, py, w, h, 0.2, 0, 7); x.fill(); x.fillStyle = 'rgba(200,220,255,.12)'; x.beginPath(); x.ellipse(px - 10, py - 5, w * 0.4, h * 0.3, 0.2, 0, 7); x.fill(); });
      for (let i = 0; i < 60; i++) { x.fillStyle = ['#7c2d12', '#9a3412', '#78716c', '#57534e'][i % 4]; x.save(); x.translate(r() * AW, r() * AH); x.rotate(r() * 3); x.fillRect(-5, -3, 10, 6); x.restore(); }
      // colchón y carrito
      x.fillStyle = '#d6d3d1'; x.fillRect(760, 300, 70, 40); x.fillStyle = 'rgba(120,80,40,.35)'; x.beginPath(); x.ellipse(790, 318, 18, 10, 0, 0, 7); x.fill(); x.strokeStyle = '#a8a29e'; x.lineWidth = 2; x.strokeRect(260, 560, 34, 22);
      // muro con pintadas arriba
      x.fillStyle = '#78716c'; x.fillRect(0, 0, AW, 24); x.fillStyle = '#57534e'; for (let i = 0; i < AW; i += 40) x.fillRect(i, 0, 2, 24);
      x.font = 'bold 18px "Chakra Petch",sans-serif'; x.textAlign = 'center'; [["B'84", 200, '#f472b6'], ['BELLVITGE', 520, '#f87171'], ['LA MINA', 820, '#38bdf8']].forEach(([t, tx, col]) => { x.lineWidth = 4; x.strokeStyle = '#111'; x.strokeText(t, tx, 19); x.fillStyle = col; x.fillText(t, tx, 19); });
      // valla metálica a los lados y abajo
      x.strokeStyle = 'rgba(200,200,210,.55)'; x.lineWidth = 1; for (let i = 24; i < AH; i += 8) { x.beginPath(); x.moveTo(4, i); x.lineTo(20, i + 8); x.moveTo(20, i); x.lineTo(4, i + 8); x.stroke(); x.beginPath(); x.moveTo(AW - 20, i); x.lineTo(AW - 4, i + 8); x.moveTo(AW - 4, i); x.lineTo(AW - 20, i + 8); x.stroke(); }
      for (let i = 0; i < AW; i += 8) { x.beginPath(); x.moveTo(i, AH - 20); x.lineTo(i + 8, AH - 4); x.moveTo(i + 8, AH - 20); x.lineTo(i, AH - 4); x.stroke(); }
      x.fillStyle = '#44403c'; for (let i = 24; i < AH; i += 80) { x.fillRect(8, i, 8, 8); x.fillRect(AW - 16, i, 8, 8); } for (let i = 0; i < AW; i += 80) x.fillRect(i, AH - 16, 8, 8);
      // coche quemado
      const [cx, cy, cw, ch] = OBS[0].r; x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(cx + 6, cy + 8, cw, ch); x.fillStyle = '#3f2a1d'; x.fillRect(cx, cy, cw, ch); x.fillStyle = '#7c2d12'; x.fillRect(cx + 4, cy + 4, cw - 8, ch - 8); x.fillStyle = '#1c1917'; x.fillRect(cx + 30, cy + 8, 30, ch - 16); x.fillRect(cx + 74, cy + 8, 26, ch - 16); x.fillStyle = 'rgba(120,113,108,.5)'; for (let i = 0; i < 14; i++) x.fillRect(cx + r() * cw, cy + r() * ch, 6, 4); x.fillStyle = '#111'; [[cx + 14, cy - 4], [cx + cw - 30, cy - 4], [cx + 14, cy + ch - 2], [cx + cw - 30, cy + ch - 2]].forEach(([wx, wy]) => x.fillRect(wx, wy, 18, 6));
      // palés
      const [bx, by, bw, bh] = OBS[4].r; x.fillStyle = '#a16207'; for (let i = 0; i < 5; i++) x.fillRect(bx, by + i * 7.5, bw, 5); x.fillStyle = '#713f12'; x.fillRect(bx + 4, by, 6, bh); x.fillRect(bx + bw - 10, by, 6, bh);
      // bidones
      FIRE.forEach(([fx, fy]) => { x.fillStyle = 'rgba(0,0,0,.4)'; x.beginPath(); x.ellipse(fx + 4, fy + 5, 19, 15, 0, 0, 7); x.fill(); x.fillStyle = '#334155'; x.beginPath(); x.arc(fx, fy, 18, 0, 7); x.fill(); x.strokeStyle = '#1e293b'; x.lineWidth = 3; x.stroke(); x.fillStyle = '#111'; x.beginPath(); x.arc(fx, fy, 13, 0, 7); x.fill(); });
      return (this.bgC = c);
    },
    render() {
      const g = this.g, d = this.dpr, Z = this.Z, cam = this.cam; g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = '#0c0a09'; g.fillRect(0, 0, this.vw, this.vh);
      g.save(); g.translate(this.vw / 2, this.vh / 2); g.scale(Z, Z); g.translate(-cam.x, -cam.y); g.imageSmoothingEnabled = true;
      g.drawImage(this.bg(), 0, 0, AW, AH);
      // luz de las hogueras
      const t = this.t; FIRE.forEach(([fx, fy], i) => { const f = 0.75 + 0.25 * Math.sin(t * 9 + i * 2) * Math.sin(t * 5 + i); const lg = g.createRadialGradient(fx, fy, 6, fx, fy, 150); lg.addColorStop(0, `rgba(251,146,60,${0.28 * f})`); lg.addColorStop(1, 'rgba(251,146,60,0)'); g.fillStyle = lg; g.fillRect(fx - 150, fy - 150, 300, 300); g.fillStyle = '#f97316'; for (let k = 0; k < 6; k++) { const an = k / 6 * 6.28 + t * 2, rr = 6 + Math.sin(t * 12 + k) * 2; g.beginPath(); g.arc(fx + Math.cos(an) * 4, fy + Math.sin(an) * 4 - 2, rr, 0, 7); g.fill(); } g.fillStyle = '#fde047'; g.beginPath(); g.arc(fx, fy - 2, 5 + Math.sin(t * 15 + i), 0, 7); g.fill(); });
      // objetos del suelo
      this.items.forEach(it => { g.save(); g.translate(it.x, it.y + Math.sin(t * 4 + it.x) * 1.5); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(2, 5, 12, 5, 0, 0, 7); g.fill(); if (it.k === 'bocata') { g.fillStyle = '#d97706'; g.beginPath(); g.ellipse(0, 0, 13, 6, 0, 0, 7); g.fill(); g.fillStyle = '#fde68a'; g.fillRect(-11, -1, 22, 2); } else { const W = WPN[it.k]; g.rotate(0.6); g.strokeStyle = W.col; g.lineWidth = it.k === 'cadena' ? 3 : 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-W.len / 2, 0); g.lineTo(W.len / 2, 0); g.stroke(); } g.restore(); g.save(); g.globalAlpha = 0.6 + 0.4 * Math.sin(t * 5); g.strokeStyle = '#fbbf24'; g.lineWidth = 1.5; g.beginPath(); g.arc(it.x, it.y, 16, 0, 7); g.stroke(); g.restore(); });
      // personajes ordenados por profundidad
      const all = [this.pl].concat(this.allies, this.en).sort((a, b) => a.y - b.y);
      all.forEach(o => this.drawO(g, o));
      this.proj.forEach(q => { g.save(); g.translate(q.x, q.y); g.rotate(q.t * 16); g.fillStyle = '#166534'; g.fillRect(-4, -9, 8, 15); g.fillStyle = '#fbbf24'; g.fillRect(-4, -3, 8, 4); g.restore(); });
      this.drawFx(g);
      // viñeta nocturna
      g.restore();
      const vg = g.createRadialGradient(this.vw / 2, this.vh / 2, Math.min(this.vw, this.vh) * 0.3, this.vw / 2, this.vh / 2, Math.max(this.vw, this.vh) * 0.75); vg.addColorStop(0, 'rgba(0,0,20,0)'); vg.addColorStop(1, 'rgba(0,0,20,.55)'); g.fillStyle = vg; g.fillRect(0, 0, this.vw, this.vh);
      this.hud(g);
    },
    drawO(g, o) {
      const C = CharArt, dead = o.hp <= 0, moving = !!o.mv || (o === this.pl && (Math.abs(this.stick.x) + Math.abs(this.stick.y) > 0.15 || this.inp('left') || this.inp('right') || this.inp('up') || this.inp('down')) && o.atkT <= 0);
      g.save();
      if (o.down > 0 || dead) { g.translate(o.x, o.y); g.rotate(Math.PI / 2); g.translate(-o.x, -o.y + 6); g.globalAlpha = dead && o.team === 'e' ? 0.75 : 1; }
      if (o.team === 'e' && o.st === 'wind') { g.fillStyle = 'rgba(239,68,68,.35)'; g.beginPath(); g.arc(o.x, o.y, 18, 0, 7); g.fill(); }
      if (o.boss && (o.st === 'aim' || o.st === 'spinW')) { g.strokeStyle = 'rgba(239,68,68,.8)'; g.lineWidth = 3; g.setLineDash([8, 6]); if (o.st === 'aim') { g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(o.x + Math.cos(o.ca) * 220, o.y + Math.sin(o.ca) * 220); g.stroke(); } else { g.beginPath(); g.arc(o.x, o.y, 78, 0, 7); g.stroke(); } g.setLineDash([]); }
      const sc = o.boss ? 1.3 : 1; if (sc !== 1) { g.translate(o.x, o.y); g.scale(sc, sc); g.translate(-o.x, -o.y); }
      let ok = false;
      if (o.team === 'p') ok = C.drawCrew(g, o.crewId, o);
      else if (o.story) ok = C.drawStory(g, o.story, o.x, o.y, o, moving);
      else ok = C.drawNPC(g, o, moving, 'rival');
      if (!ok) { g.fillStyle = o.team === 'e' ? '#b91c1c' : o.team === 'a' ? '#15803d' : '#fbbf24'; g.beginPath(); g.arc(o.x, o.y - 10, 9, 0, 7); g.fill(); }
      g.restore();
      if (o === this.pl && o.wpn) { const W = WPN[o.wpn.k], a = o.angle + (o.attackCd > 0 ? -0.8 + (0.3 - o.attackCd) * 6 : 0.4); g.save(); g.strokeStyle = W.col; g.lineWidth = o.wpn.k === 'cadena' ? 2.5 : 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(o.x + Math.cos(o.angle) * 6, o.y - 12); g.lineTo(o.x + Math.cos(a) * (W.len * 0.8 + 6), o.y - 12 + Math.sin(a) * W.len * 0.8); g.stroke(); g.restore(); }
      if (!dead && o !== this.pl) { const w = o.boss ? 40 : 24, f = o.hp / o.hpMax; g.fillStyle = 'rgba(0,0,0,.7)'; g.fillRect(o.x - w / 2 - 1, o.y - (o.boss ? 62 : 46), w + 2, 5); g.fillStyle = o.team === 'e' ? '#ef4444' : '#4ade80'; g.fillRect(o.x - w / 2, o.y - (o.boss ? 61 : 45), w * f, 3); }
      if (o.team === 'e' && o.st === 'wind' && !dead) { g.font = 'bold 14px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fde047'; g.fillText('!', o.x, o.y - 50); }
    },
    drawFx(g) {
      for (const f of this.fx) { const k = f.t / f.ttl; g.save();
        if (f.k === 'spark') { g.translate(f.x, f.y); g.globalAlpha = 1 - k; g.fillStyle = f.col; g.beginPath(); for (let i = 0; i < 12; i++) { const r = i % 2 ? 4 + 6 * k : 10 + 12 * k, an = i / 12 * 6.283; g.lineTo(Math.cos(an) * r, Math.sin(an) * r); } g.fill(); }
        else if (f.k === 'word' || f.k === 'num') { g.globalAlpha = 1 - k * k; g.font = f.k === 'num' ? 'bold 11px "Share Tech Mono",monospace' : 'bold 13px "Chakra Petch",sans-serif'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#000'; g.strokeText(f.txt, f.x, f.y - 16 * k); g.fillStyle = f.col || '#fde68a'; g.fillText(f.txt, f.x, f.y - 16 * k); }
        else if (f.k === 'shard') { g.globalAlpha = 1 - k; g.fillStyle = '#86efac'; g.fillRect(f.x + f.vx * f.t, f.y + f.vy * f.t, 3, 2); }
        else if (f.k === 'swing') { g.globalAlpha = 0.5 * (1 - k); g.strokeStyle = f.w ? f.w.col : '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(f.x, f.y - 10, f.r, f.a - 0.8, f.a + 0.8); g.stroke(); }
        else if (f.k === 'ring') { g.globalAlpha = 0.7 * (1 - k); g.strokeStyle = f.col || '#fde047'; g.lineWidth = 6 * (1 - k) + 1; g.beginPath(); g.arc(f.x, f.y, (f.r || 110) * (0.3 + k * 0.8), 0, 7); g.stroke(); }
        g.restore(); }
    },
    hud(g) {
      const p = this.pl, W = Math.min(220, this.vw * 0.45);
      g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(10, 10, W + 8, 44); g.fillStyle = '#7f1d1d'; g.fillRect(14, 14, W, 12); g.fillStyle = p.hp / p.hpMax > 0.3 ? '#facc15' : '#ef4444'; g.fillRect(14, 14, W * Math.max(0, p.hp) / p.hpMax, 12);
      g.fillStyle = '#1e3a8a'; g.fillRect(14, 32, W, 7); g.fillStyle = p.meter >= 100 ? (Math.sin(this.t * 12) > 0 ? '#f97316' : '#fde047') : '#3b82f6'; g.fillRect(14, 32, W * p.meter / 100, 7);
      g.font = 'bold 10px "Share Tech Mono",monospace'; g.textAlign = 'left'; g.fillStyle = '#bfdbfe'; g.fillText('MALA LECHE' + (p.wpn ? ' · ' + p.wpn.k.toUpperCase() + ' ×' + p.wpn.uses : ''), 14, 50);
      this.allies.forEach((a, i) => { const y = 62 + i * 16; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(10, y, 120, 13); g.fillStyle = a.hp > 0 ? '#4ade80' : '#7f1d1d'; g.fillRect(12, y + 2, 60 * Math.max(0, a.hp) / a.hpMax, 9); g.fillStyle = '#e7e5e4'; g.fillText(a.name, 76, y + 10); });
      const left = this.en.filter(e => e.hp > 0).length;
      g.textAlign = 'center'; g.font = 'bold 13px "Chakra Petch",sans-serif'; g.fillStyle = 'rgba(0,0,0,.6)'; const wy = this.vw < 640 ? (68 + this.allies.length * 16) : 10, wx = this.vw < 640 ? 94 : this.vw / 2; g.fillRect(wx - 80, wy, 160, 22); g.fillStyle = '#fde68a'; g.fillText(`OLEADA ${Math.max(1, this.wave)}/${this.nW} · QUEDAN ${left}`, wx, wy + 16);
      const boss = this.en.find(e => e.boss && e.hp > 0); if (boss) { const bw = Math.min(300, this.vw * 0.6); g.fillStyle = 'rgba(0,0,0,.7)'; const by = this.vw < 640 ? this.vh * 0.16 : 38; g.fillRect(this.vw / 2 - bw / 2 - 2, by, bw + 4, 14); g.fillStyle = '#ef4444'; g.fillRect(this.vw / 2 - bw / 2, by + 2, bw * boss.hp / boss.hpMax, 10); g.font = 'bold 11px "Chakra Petch",sans-serif'; g.fillStyle = '#fff'; g.fillText('☠ ' + boss.name, this.vw / 2, by + 26); }
      if (this.txt) { const T = this.txt, k = T.t / T.ttl, s = Math.min(42, this.vw / 13); g.save(); g.globalAlpha = k > 0.8 ? (1 - k) * 5 : 1; g.font = `bold ${s | 0}px "Chakra Petch",sans-serif`; g.textAlign = 'center'; g.lineWidth = 7; g.strokeStyle = '#000'; g.strokeText(T.txt, this.vw / 2, this.vh * 0.36); g.fillStyle = T.col; g.fillText(T.txt, this.vw / 2, this.vh * 0.36); g.restore(); }
      if (this.el.classList.contains('desk')) { g.font = '12px "Share Tech Mono",monospace'; g.fillStyle = '#a8a29e'; g.textAlign = 'center'; g.fillText('WASD moverse · J pegar (combo) · K esquiva · I poder (con la barra llena: RUMBA)', this.vw / 2, this.vh - 12); }
    }
  };
  window.Arena = Arena;

  // ---------- entradas desde el mundo ----------
  const wrap = (o, k, fn) => { const f = o[k]; o[k] = function () { return fn.call(this, f, ...arguments); }; };
  const Bandas = {
    defend() {
      const atk = Guerra.atk; if (!atk) return; const tc = atk.tc;
      Arena.start({ title: 'DEFIENDE ' + tc.name, waves: 3, onEnd: (win) => {
        const G = Game;
        if (win) { G.peds = G.peds.filter(p => p.war !== tc.id); showToast('🏴 ¡Los habéis echado del descampado!'); }
        else { if (Guerra.atk) Guerra.atk.prog = 1; showToast('🤕 Os han molido a palos. La esquina está perdida'); }
      } });
    },
    quedada() {
      const G = Game, P = G.player; if ((this.cd || 0) > Date.now()) { showToast('⏳ Los rivales aún se lamen las heridas. Vuelve más tarde'); return; }
      try { closeModal(); } catch (e) { } this.cd = Date.now() + 4 * 60 * 1000;
      Arena.start({ title: 'QUEDADA EN EL DESCAMPADO', waves: 3, onEnd: (win, info) => {
        if (win) { const r = 300 + info.ko * 25; P.pelas += r; try { Fama.add(5, 'quedada'); } catch (e) { } try { G.addScore(800, 'PELEA DE BANDAS', '#fbbf24'); } catch (e) { } showToast(`🏴 ¡Ganáis la quedada! +${r} PTA y la banda rival os respeta`); }
        else { const lost = Math.min(P.pelas, 120); P.pelas -= lost; try { Fama.add(-2); } catch (e) { } showToast(`🤕 Perdéis la quedada. −${lost} PTA` + (info.downs.length ? ' y hay heridos en la banda' : '')); }
      } });
    }
  };
  window.Bandas = Bandas;
  const boot = () => {
    if (typeof Game === 'undefined' || typeof V5 === 'undefined' || typeof Guerra === 'undefined' || typeof CharArt === 'undefined') return setTimeout(boot, 300);
    wrap(V5, 'context', function (o) {
      const G = Game, P = G.player, a = Guerra.atk;
      if (a && !P.inVehicle && !Arena.on && Math.hypot(P.x - a.tc.x, P.y - a.tc.y) < 230) return { type: 'v5', icon: '⚔️', label: 'PELEA\nBANDAS', border: '#f87171', bg: 'rgba(127,29,29,0.92)', run: () => Bandas.defend() };
      return o.call(this);
    });
  };
  boot();
})();
