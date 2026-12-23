/* ===== EL CHATO A TOPE: minijuego estilo Tapper detrás de la barra del Bar El Chato =====
   Noche de partido y el Chato está solo. Cuatro barras, la clientela entra por la puerta (izquierda) y avanza
   hacia los grifos (derecha). Tú vas de grifo en grifo sirviendo cañas que resbalan por la barra.
   - Cada caña empuja al cliente hacia la puerta; si sale, cuenta. Luego devuelve el vaso vacío: cógelo.
   - Pierdes una vida si: una caña cae al final de la barra sin nadie, un vaso vacío se rompe, un cliente llega al grifo
     o un matón de Vargas llega al grifo. A los matones no les sirvas: lánzales una litrona (no les des a los clientes).
   - Propinas 💰 en la barra: ve a por ellas (dan pelas de verdad).
   - Clientes: hojas de lucha de los parroquianos (obrero, borracho, macarra). Matones: la hoja del teniente rival.
   Controles: ▲ ▼ cambiar de barra (vuelves al grifo) · ◀ ▶ andar por la barra · CAÑA servir · LITRONA lanzar.
   Teclado: W/S o flechas, A/D, J o espacio caña, K litrona. Solo en horizontal en el móvil.
   API: Tapper.start({ onEnd(win, info) }) · Tapper.on                                                          */
(function () {
  'use strict';
  const LW = 640, LH = 360, LANES = 4, LY = [128, 186, 244, 302], X0 = 70, TAP = 586, SC = 0.42;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[(Math.random() * a.length) | 0];
  const sfx = (f, t, d, v, s) => { try { AudioEngine.playOneShot(f, t, d, v, s); } catch (e) { } };
  const IMG = {}, im = (s) => IMG[s] || (IMG[s] = CharArt.load(s)), ok = (i) => CharArt.ok(i);
  const CLIENT = ['bar_obrero', 'bar_borracho', 'bar_macarra'];
  // la barra se estrecha un poco hacia el fondo (pseudo-perspectiva): las barras de arriba son más cortas
  const barL = (l) => X0 + (LANES - 1 - l) * 10, barR = () => TAP - 14;

  const T = {
    on: false, el: null, cv: null, g: null, R: 1, keys: {}, btn: {}, prev: {},
    start(cfg) {
      if (this.on || (window.Lucha && Lucha.on) || (window.Arena && Arena.on)) return false;
      this.cfg = cfg || {}; this.on = true; this.build();
      this.pid = CharArt.crewIdOf(Game.player.charIdx);
      this.lives = 3; this.combo = 0; this.bestCombo = 0; this.shk = 0; this.hint = 9; this.golT = rnd(18, 28); this.beepT = 0; this.score = 0; this.tips = 0; this.level = 0; this.fx = []; this.txt = null; this.endT = 0;
      [`assets/lucha/${this.pid}_side.webp`, 'assets/lucha/rival_side.webp', 'assets/lucha/botella.webp'].concat(['fondo', 'portada', 'barra', 'grifo', 'puerta', 'cana', 'jarra', 'vacio', 'roto', 'propina'].map(k => `assets/tapper/${k}.webp`)).concat(CLIENT.map(c => `assets/lucha/${c}_side.webp`)).forEach(im);
      this.p = { lane: 0, x: TAP, face: -1, walkT: 0, pour: 0, serveCd: 0, throwCd: 0, st: 'idle' };
      this.splash = 3; this.nextLevel();
      if (window.LuchaRot) LuchaRot.enter(); this.el.style.display = 'flex'; this.fit(); this.keys = {}; this.btn = {}; this.prev = {}; this.last = performance.now();
      requestAnimationFrame(t => this.loop(t)); return true;
    },
    nextLevel() {
      this.level++; this.cust = []; this.mugs = []; this.empties = []; this.bottles = []; this.tipsOn = [];
      this.toSpawn = 6 + this.level * 3; this.total = this.toSpawn; this.rushN = 0; this.rushed = false; this.spawnT = 1.5; this.served = 0; this.pause = 2.2;
      this.say(this.level === 1 ? '¡NOCHE DE PARTIDO!' : `RONDA ${this.level}`, '#fbbf24', 2);
      this.p.lane = 1; this.p.x = TAP;
    },
    finish(win) {
      if (!this.on) return; this.on = false; this.el.style.display = 'none'; if (window.LuchaRot) LuchaRot.leave(); for (const k in IMG) delete IMG[k];
      try { if (this.cfg.onEnd) this.cfg.onEnd(win, { score: this.score, tips: this.tips, level: this.level, combo: this.bestCombo }); } catch (e) { console.error(e); }
      try { Game.updateHud(); } catch (e) { }
    },

    // ---------- DOM (mismo estilo de botones que las peleas) ----------
    build() {
      if (this.el) return;
      const st = document.createElement('style');
      st.textContent = `#tapper{position:fixed;inset:0;z-index:100000;background:#050407;display:none;flex-direction:column;align-items:center;justify-content:center;touch-action:none;user-select:none;-webkit-user-select:none;font-family:"Chakra Petch",sans-serif}
#tapper canvas{display:block;background:#000}
#tapper .lpad{flex:none;margin-top:20px;width:100%;display:flex;justify-content:space-between;align-items:flex-end;padding:10px 14px;box-sizing:border-box;gap:10px}
#tapper .lzone{position:relative;width:46vw;max-width:260px;height:190px;touch-action:none}
#tapper .ljb{position:absolute;left:14px;bottom:14px;width:124px;height:124px;border-radius:50%;background:rgba(20,18,22,.55);border:2px solid rgba(255,183,3,.55);box-shadow:inset 0 0 14px rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center}
#tapper .ljk{width:50px;height:50px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ffd166,#b45309);border:2px solid #fff3db;box-shadow:0 4px 10px rgba(0,0,0,.75)}
#tapper .lact{display:flex;gap:9px;align-items:flex-end}
#tapper .lb{width:66px;height:66px;border-radius:50%;background:rgba(24,21,19,.86);border:2px solid #c28b44;color:#fff4de;font:700 11px/1.08 "Chakra Petch",sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;box-shadow:0 4px 10px rgba(0,0,0,.75);transition:transform .06s}
#tapper .lb.big{width:88px;height:88px;font-size:12px;border-width:3px;border-color:#fbbf24}
#tapper .lb.on{transform:scale(.92);filter:brightness(1.35)}
#tapper .lb.p{border-color:#4ade80}
#tapper .lx{position:absolute;top:8px;right:8px;z-index:2;border:1px solid #78716c;background:rgba(0,0,0,.6);color:#d6d3d1;border-radius:8px;padding:5px 9px;font:12px "Share Tech Mono",monospace}
#tapper .lk{color:#a8a29e;font:12px "Share Tech Mono",monospace;text-align:center;padding:8px}
#tapper.land .lpad{position:absolute;left:0;right:0;bottom:0;margin:0;pointer-events:none;opacity:.78}
#tapper.land .lpad .lb,#tapper.land .lpad .lzone{pointer-events:auto}
#tapper.desk .lpad{display:none}`;
      document.head.appendChild(st);
      const el = document.createElement('div'); el.id = 'tapper';
      el.innerHTML = `<canvas></canvas><button class="lx">🏳 DEJAR LA BARRA</button>
<div class="lpad"><div class="lzone"><div class="ljb"><div class="ljk"></div></div></div>
<div class="lact"><div class="lb p" data-k="throw">🍾<br>LITRONA</div><div class="lb big" data-k="serve">🍺<br>CAÑA</div></div></div>
<div class="lk">W/S o ↑↓ cambiar de barra · A/D andar · J o espacio: caña · K: litrona a los matones</div>`;
      document.body.appendChild(el); this.el = el; this.cv = el.querySelector('canvas'); this.g = this.cv.getContext('2d');
      el.querySelector('.lx').addEventListener('click', e => dosToques(e.currentTarget, () => { this.lives = 0; this.endT = 0.01; }));
      el.querySelectorAll('.lb').forEach(b => {
        const k = b.dataset.k, on = (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { } this.btn[k] = true; b.classList.add('on'); }, off = () => { this.btn[k] = false; b.classList.remove('on'); };
        b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
      });
      const zone = el.querySelector('.lzone'), base = el.querySelector('.ljb'), knob = el.querySelector('.ljk'); let jid = null;
      const jmove = (e) => {
        const r = base.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let dx = (e.clientX - cx) / (r.width / 2), dy = (e.clientY - cy) / (r.height / 2); const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; }
        knob.style.transform = `translate(${dx * 38}px,${dy * 38}px)`; const v = Math.abs(dy) > Math.abs(dx);
        this.btn.up = v && dy < -0.45; this.btn.down = v && dy > 0.45; this.btn.left = !v && dx < -0.4; this.btn.right = !v && dx > 0.4;
      };
      const jend = () => { jid = null; knob.style.transform = ''; this.btn.left = this.btn.right = this.btn.up = this.btn.down = false; };
      zone.addEventListener('pointerdown', e => { e.preventDefault(); jid = e.pointerId; try { zone.setPointerCapture(e.pointerId); } catch (x) { } jmove(e); });
      zone.addEventListener('pointermove', e => { if (jid === e.pointerId) jmove(e); });
      zone.addEventListener('pointerup', jend); zone.addEventListener('pointercancel', jend);
      const KM = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', KeyJ: 'serve', Space: 'serve', Enter: 'serve', KeyK: 'throw', KeyL: 'throw' };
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
      this.cv.style.width = w + 'px'; this.cv.style.height = h + 'px'; this.cv.width = Math.round(LW * R); this.cv.height = Math.round(LH * R); this.R = R;
      const s = port ? Math.min(1.25, Math.max(0.85, vw / 390)) : Math.min(1, vh / 420);
      this.el.querySelectorAll('.lzone,.lact').forEach(gp => { gp.style.transform = `scale(${s.toFixed(2)})`; gp.style.transformOrigin = gp.classList.contains('lzone') ? 'left bottom' : 'right bottom'; });
    },
    seq(a) { a.forEach(n => setTimeout(() => { if (this.on) sfx(n[0], n[1], n[2], n[3], n[4]); }, n[5] || 0)); },
    chime() { this.seq([[880, 'sine', .1, .025, 0, 0], [1175, 'sine', .14, .02, 0, 90]]); },
    alarm() { this.seq([[700, 'square', .09, .035, 500, 0], [500, 'square', .09, .035, 700, 110], [700, 'square', .09, .035, 500, 220]]); },
    clink() { this.seq([[1200, 'triangle', .05, .03, 0, 0], [1700, 'triangle', .07, .025, 0, 60]]); },
    jingle() { this.seq([[660, 'square', .08, .035, 0, 0], [880, 'square', .08, .035, 0, 80], [1320, 'square', .14, .035, 0, 160]]); },
    fanfare() { this.seq([[523, 'square', .12, .05, 0, 0], [659, 'square', .12, .05, 0, 120], [784, 'square', .12, .05, 0, 240], [1047, 'square', .3, .05, 0, 360]]); },
    gol() {
      this.say('⚽ ¡GOOOL! · RESPIRA', '#fde68a', 1.6); this.shk = 0.15;
      this.cust.forEach(c => { if (!c.gone && c.push <= 0 && c.drink <= 0) c.wait = Math.max(c.wait, 2.6); });
      this.seq([[180, 'sawtooth', .5, .04, 260, 0], [220, 'sawtooth', .5, .04, 330, 150], [300, 'sawtooth', .6, .035, 180, 300]]);
    },
    award(base, x, lane) {
      this.combo++; this.bestCombo = Math.max(this.bestCombo, this.combo);
      const mult = Math.min(3, 1 + Math.floor(this.combo / 5) * 0.5); this.score += Math.round(base * mult);
      if (this.combo % 5 === 0) { this.pop(x, LY[lane] - 85, 'COMBO x' + mult, '#fb923c'); this.jingle(); }
    },
    inp(k) { return !!(this.keys[k] || this.btn[k]); },
    pressed(k) { return this.inp(k) && !this.prev[k]; },
    say(txt, col, ttl) { this.txt = { txt, col: col || '#fff', t: 0, ttl: ttl || 1.2 }; },
    pop(x, y, txt, col) { this.fx.push({ k: 'txt', x, y, txt, col, t: 0, ttl: 0.9 }); },
    loop(t) {
      if (!this.on) return;
      const dt = Math.min(0.05, (t - this.last) / 1000 || 0.016); this.last = t;
      if (window.LuchaRot && LuchaRot.wait()) { this.keys = {}; this.btn = {}; requestAnimationFrame(tt => this.loop(tt)); return; }
      this.update(dt); this.render();
      ['up', 'down', 'left', 'right', 'serve', 'throw'].forEach(k => this.prev[k] = this.inp(k));
      requestAnimationFrame(tt => this.loop(tt));
    },

    // ---------- lógica ----------
    lose(why, x, lane) {
      if (this.endT) return;
      this.lives--; this.combo = 0; this.shk = 0.4; this.fx.push({ k: 'glass', x, y: LY[lane] - 8, t: 0, ttl: 0.5 }); sfx(1600, 'square', 0.08, 0.05, 400); sfx(120, 'sawtooth', 0.25, 0.06, 60);
      this.say(why, '#f87171', 1.4);
      // como en la recreativa: tras un fallo, la barra se vacía y se respira un momento
      this.cust.forEach(c => { if (!c.gone) { c.x = Math.min(c.x, barL(c.lane) + 20); c.wait = 1.2; } }); this.mugs = []; this.empties = []; this.bottles = []; this.pause = 1.6;
      if (this.lives <= 0) { this.seq([[440,'sawtooth',.25,.05,300,0],[330,'sawtooth',.25,.05,220,220],[220,'sawtooth',.5,.06,110,440]]); this.endT = 2.2; this.say('¡TE HAN ECHADO DE LA BARRA!', '#f87171', 2.2); }
    },
    spawn() {
      const thug = this.level >= 2 && Math.random() < Math.min(0.28, 0.1 + this.level * 0.05);
      const busy = (l) => this.cust.filter(c => c.lane === l && !c.gone && c.x < barL(l) + 70).length;
      const free = [0, 1, 2, 3].filter(l => !busy(l)); if (!free.length) return false;
      const lane = pick(free);
      this.cust.push({ lane, x: barL(lane) - 24, id: thug ? 'rival' : pick(CLIENT), thug, st: 'walk', t: 0, wait: 0, walkT: rnd(0, 1), step: 0, sp: thug ? 26 + this.level * 2 : 14 + this.level * 2.4, drink: 0, push: 0, gone: false, need: (!thug && this.level >= 2 && Math.random() < Math.min(0.35, 0.12 + this.level * 0.05)) ? 2 : 1, warn: thug ? 1.4 : 0 });
      if (thug) { this.say('¡MATÓN EN LA BARRA ' + (lane + 1) + '!', '#f87171', 1.2); this.alarm(); } else this.chime();
      return true;
    },
    update(dt) {
      if (this.txt) { this.txt.t += dt; if (this.txt.t > this.txt.ttl) this.txt = null; }
      this.fx = this.fx.filter(f => (f.t += dt) < f.ttl); this.shk = Math.max(0, this.shk - dt); this.beepT -= dt;
      if (this.endT) { this.endT -= dt; if (this.endT <= 0) { this.endT = 0; this.finish(this.level > 1 || this.score >= 1500); } return; }
      if (this.splash > 0) { this.splash -= dt; if (this.pressed('serve') || this.pressed('throw')) this.splash = 0; return; }
      if (this.hint > 0) this.hint -= dt;
      if (this.pause <= 0 && this.toSpawn + this.cust.length > 0 && (this.golT -= dt) <= 0) { this.golT = rnd(22, 34); this.gol(); }
      const p = this.p;
      // barman: cambiar de barra te lleva al grifo; andar por la barra para coger propinas y vasos
      if (this.pressed('up') && p.lane > 0) { p.lane--; p.x = TAP; sfx(500, 'triangle', 0.04, 0.03); }
      if (this.pressed('down') && p.lane < LANES - 1) { p.lane++; p.x = TAP; sfx(400, 'triangle', 0.04, 0.03); }
      let mv = 0; if (this.inp('left')) mv -= 1; if (this.inp('right')) mv += 1;
      p.x = clamp(p.x + mv * 190 * dt, barL(p.lane) + 30, TAP); if (mv) { p.walkT += dt; p.face = mv > 0 ? 1 : -1; } else p.face = -1;
      p.serveCd -= dt; p.throwCd -= dt; if (p.pour > 0) p.pour -= dt;
      if (this.pressed('serve')) {
        if (p.x < TAP - 6) this.say('¡AL GRIFO!', '#a8a29e', 0.5);
        else if (p.serveCd <= 0) { p.serveCd = 0.22; p.pour = 0.18; this.mugs.push({ lane: p.lane, x: TAP - 28, v: 230 + this.level * 12 }); sfx(260, 'sine', 0.12, 0.04, 520); }
      }
      if (this.pressed('throw') && p.throwCd <= 0) { p.throwCd = 0.8; this.bottles.push({ lane: p.lane, x: p.x - 24, v: 330, rot: 0 }); sfx(420, 'triangle', 0.15, 0.05, 200); }
      if (this.pause > 0) { this.pause -= dt; }
      else if (this.toSpawn > 0) { this.spawnT -= dt; if (this.spawnT <= 0) { if (this.spawn()) this.toSpawn--; if (!this.rushed && this.total >= 9 && this.toSpawn <= this.total / 2) { this.rushed = true; this.rushN = 4; this.say('¡HORA PUNTA!', '#fb923c', 1.4); this.alarm(); }
          this.spawnT = this.rushN > 0 ? (this.rushN--, Math.max(0.8, rnd(1.0, 1.5) - this.level * 0.08)) : Math.max(0.7, rnd(1.6, 3.0) - this.level * 0.18); } }
      // clientes: avanzan a tirones hacia el grifo
      for (const c of this.cust) {
        if (c.gone) continue; c.t += dt; if (c.warn > 0) c.warn -= dt;
        if (c.push > 0) { const s = Math.min(c.push, 240 * dt); c.x -= s; c.push -= s; c.walkT -= dt; if (c.x < barL(c.lane) - 20) { c.gone = true; this.score += 50; if (Math.random() < 0.3) this.tipsOn.push({ lane: c.lane, x: rnd(barL(c.lane) + 60, TAP - 120), t: 0 }); } continue; }
        if (c.drink > 0) { c.drink -= dt; if (c.drink <= 0) { this.empties.push({ lane: c.lane, x: c.x + 16, v: 110 + this.level * 8 }); c.wait = 0.8; } continue; }
        if (this.pause > 0) continue;
        if (c.wait > 0) { c.wait -= dt; continue; }
        c.step -= dt; if (c.step <= 0) c.step = c.st === 'walk' ? rnd(0.6, 1.4) : rnd(0.7, 1.6), c.st = c.st === 'walk' ? 'idle' : 'walk';
        if (c.st === 'walk') { c.x += c.sp * dt * (c.thug ? 1.6 : 1); c.walkT += dt; }
        if (c.x >= TAP - 40) { this.lose(c.thug ? '¡UN MATÓN EN LA BARRA!' : '¡SE TE HA COLADO UNO!', c.x, c.lane); break; }
      }
      this.cust = this.cust.filter(c => !c.gone || false);
      if (this.beepT <= 0 && this.cust.some(c => !c.gone && c.push <= 0 && c.x > TAP - 110)) { this.beepT = 0.45; sfx(900, 'square', 0.05, 0.025); }
      // cañas que resbalan
      for (const m of this.mugs) {
        m.x -= m.v * dt;
        const c = this.cust.filter(c => c.lane === m.lane && !c.gone && !c.thug && c.drink <= 0 && c.push <= 0 && Math.abs(c.x + 14 - m.x) < 14)[0];
        if (c) { m.dead = true; sfx(700, 'triangle', 0.05, 0.03);
          if (c.need > 1) { c.need--; c.push = 40; this.award(25, c.x, c.lane); this.pop(c.x, LY[c.lane] - 60, '¡OTRA!', '#fde68a'); }
          else { c.push = 110 + rnd(0, 40); c.drink = 1.4 + rnd(0, 0.6); this.served++; this.award(25, c.x, c.lane); this.pop(c.x, LY[c.lane] - 60, '🍺', '#fde68a'); } }
        else if (m.x < barL(m.lane) + 4) { m.dead = true; this.lose('¡CAÑA AL SUELO!', barL(m.lane), m.lane); break; }
      }
      // al recibir la caña primero retroceden y luego beben (la orden empujar→beber está arriba)
      this.mugs = this.mugs.filter(m => !m.dead);
      // vasos vacíos que vuelven
      for (const e of this.empties) {
        e.x += e.v * dt;
        if (p.lane === e.lane && Math.abs(p.x - 20 - e.x) < 18) { e.dead = true; this.award(100, p.x - 20, e.lane); this.clink(); this.pop(p.x - 20, LY[e.lane] - 50, '+100', '#a7f3d0'); continue; }
        if (e.x > TAP - 4) { e.dead = true; this.lose('¡VASO ROTO!', TAP, e.lane); break; }
      }
      this.empties = this.empties.filter(e => !e.dead);
      // litronas: solo para los matones
      for (const b of this.bottles) {
        b.x -= b.v * dt; b.rot += dt * 14;
        const c = this.cust.find(c => c.lane === b.lane && !c.gone && Math.abs(c.x + 14 - b.x) < 16);
        if (c) { b.dead = true; this.fx.push({ k: 'glass', x: b.x, y: LY[b.lane] - 30, t: 0, ttl: 0.4 }); sfx(1400, 'square', 0.06, 0.04);
          if (c.thug) { c.gone = true; this.score += 200; this.pop(c.x, LY[c.lane] - 70, '¡FUERA! +200', '#fca5a5'); }
          else { c.push = 200; c.drink = 0; this.combo = 0; this.score = Math.max(0, this.score - 100); this.pop(c.x, LY[c.lane] - 70, '¡A UN CLIENTE NO! −100', '#f87171'); } }
        else if (b.x < barL(b.lane) - 10) b.dead = true;
      }
      this.bottles = this.bottles.filter(b => !b.dead);
      // propinas
      for (const tp of this.tipsOn) { tp.t += dt; if (p.lane === tp.lane && Math.abs(p.x - 20 - tp.x) < 20) { tp.got = true; const v = 25 + this.level * 10; this.tips += v; this.score += 150; sfx(1800, 'triangle', 0.08, 0.04, 2400); this.pop(tp.x, LY[tp.lane] - 50, `💰 +${v} PTA`, '#4ade80'); } }
      this.tipsOn = this.tipsOn.filter(tp => !tp.got && tp.t < 9);
      // ronda superada: no queda nadie por entrar ni en la barra
      if (this.toSpawn <= 0 && !this.cust.length && !this.mugs.length && !this.empties.length && this.pause <= 0) { this.score += 500 * this.level; this.fanfare(); this.nextLevel(); }
    },

    // ---------- dibujo ----------
    drawChar(g, id, x, y, row, col, face, s) {
      const i = im(`assets/lucha/${id}_side.webp`); if (!ok(i)) { g.fillStyle = '#7c2d12'; g.fillRect(x - 8, y - 50, 16, 50); return; }
      g.save(); g.translate(x, y); g.scale(face * (s || SC), s || SC); g.drawImage(i, col * 160, row * 200, 160, 200, -80, -190, 160, 200); g.restore();
    },
    render() {
      const g = this.g, R = this.R, p = this.p; g.setTransform(R, 0, 0, R, 0, 0);
      // fondo: la sala del bar, oscurecida
      if (this.splash > 0) return this.drawSplash(g);
      if (this.shk > 0) g.translate((Math.random() - 0.5) * this.shk * 14, (Math.random() - 0.5) * this.shk * 14);
      const f = im('assets/tapper/fondo.webp');
      if (ok(f)) g.drawImage(f, 0, 0, LW, LH); else { g.fillStyle = '#2a1a12'; g.fillRect(0, 0, LW, LH); }
      g.fillStyle = 'rgba(12,8,6,0.28)'; g.fillRect(0, 0, LW, LH);
      // puerta con cortina de tiras (izquierda)
      const pu = im('assets/tapper/puerta.webp');
      if (ok(pu)) { const h = 230, w = pu.naturalWidth * h / pu.naturalHeight; g.drawImage(pu, -10, LH - h, w, h); } else { g.fillStyle = '#3b2414'; g.fillRect(0, 70, 46, LH - 70); }
      for (let l = 0; l < LANES; l++) {
        const y = LY[l], x0 = barL(l), x1 = barR();
        if (l === p.lane) { g.fillStyle = 'rgba(251,191,36,0.07)'; g.fillRect(0, y - 34, LW, 62); }
        if (this.cust.some(c => c.lane === l && c.warn > 0)) { g.fillStyle = `rgba(239,68,68,${0.14 + 0.1 * Math.sin(performance.now() / 60)})`; g.fillRect(0, y - 34, LW, 62); }
        if (this.cust.some(c => c.lane === l && !c.gone && c.push <= 0 && c.x > TAP - 110)) { g.font = 'bold 22px "Chakra Petch",sans-serif'; g.textAlign = 'center'; g.fillStyle = ((performance.now() / 150) | 0) % 2 ? '#ef4444' : '#fca5a5'; g.fillText('❗', TAP + 12, y - 48); }
        // clientes y objetos detrás de la barra se dibujan antes que el mostrador (de pie al otro lado)
        for (const c of this.cust) if (c.lane === l && !c.gone) {
          let row = 0, col = ((performance.now() / 170) | 0) % 4;
          if (c.push > 0) { row = 7; col = 0; } else if (c.drink > 0) { row = 9; col = 1; } else if (c.st === 'walk' && this.pause <= 0) { row = 1; col = ((Math.abs(c.walkT) * 9) | 0) % 6; }
          this.drawChar(g, c.id, c.x, y + 4, row, col, 1);
          if (c.thug) { g.fillStyle = '#f87171'; g.font = 'bold 13px "Chakra Petch",sans-serif'; g.textAlign = 'center'; g.fillText('💢', c.x, y - 62); }
          if (c.need > 1) { g.font = 'bold 14px "Chakra Petch",sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fde68a'; g.fillText('🍺×' + c.need, c.x, y - 62); }
        }
        // mostrador de madera
        this.counter(g, x0, x1, y);
        // grifo con su barril
        const gi = im('assets/tapper/grifo.webp');
        if (ok(gi)) { const h = 52, w = gi.naturalWidth * h / gi.naturalHeight; g.drawImage(gi, TAP - w * 0.35, y + 14 - h, w, h); } else { g.fillStyle = '#9ca3af'; g.fillRect(TAP - 6, y - 40, 10, 34); }
        // propinas
        for (const tp of this.tipsOn) if (tp.lane === l) { g.globalAlpha = tp.t > 7 ? (((tp.t * 8) | 0) % 2 ? 0.3 : 1) : 1; const pi = im('assets/tapper/propina.webp'); if (ok(pi)) { const h = 16, w = pi.naturalWidth * h / pi.naturalHeight; g.drawImage(pi, tp.x - w / 2, y - 6 - h, w, h); } else { g.font = '16px sans-serif'; g.textAlign = 'center'; g.fillText('💰', tp.x, y - 8); } g.globalAlpha = 1; }
        // cañas, vasos y litronas
        for (const m of this.mugs) if (m.lane === l) this.mug(g, m.x, y - 6, true);
        for (const e of this.empties) if (e.lane === l) this.mug(g, e.x, y - 6, false);
        for (const b of this.bottles) if (b.lane === l) { const bi = im('assets/lucha/botella.webp'); g.save(); g.translate(b.x, y - 26); g.rotate(-b.rot); if (ok(bi)) { const k = 20 / bi.naturalHeight; g.drawImage(bi, -bi.naturalWidth * k / 2, -10, bi.naturalWidth * k, 20); } else { g.fillStyle = '#166534'; g.fillRect(-3, -10, 6, 20); } g.restore(); }
        // tú, delante del mostrador de tu barra
        if (l === p.lane) {
          const walking = Math.abs(p.x - TAP) > 1 && (this.inp('left') || this.inp('right'));
          const row = p.pour > 0 ? 2 : (walking ? 1 : 0), col = p.pour > 0 ? 2 : (walking ? ((p.walkT * 10) | 0) % 6 : ((performance.now() / 170) | 0) % 4);
          this.drawChar(g, this.pid, p.x + 24, y + 26, row, col, p.face, SC * 1.05);
        }
      }
      for (const f2 of this.fx) { const a = 1 - f2.t / f2.ttl; g.globalAlpha = a; const ro = im('assets/tapper/roto.webp'); if (f2.k === 'glass' && ok(ro)) { const h = 24, w = ro.naturalWidth * h / ro.naturalHeight; g.drawImage(ro, f2.x - w / 2, f2.y - h + 10 + f2.t * 30, w, h); g.globalAlpha = 1; continue; } if (f2.k === 'txt') { g.font = 'bold 16px "Chakra Petch",sans-serif'; g.textAlign = 'center'; g.fillStyle = '#000'; g.fillText(f2.txt, f2.x + 1, f2.y - f2.t * 30 + 1); g.fillStyle = f2.col; g.fillText(f2.txt, f2.x, f2.y - f2.t * 30); } else { g.fillStyle = '#d1fae5'; for (let i = 0; i < 8; i++) g.fillRect(f2.x + Math.cos(i * 0.8) * f2.t * 50, f2.y + Math.sin(i * 1.7) * f2.t * 30 + f2.t * f2.t * 60, 3, 3); } g.globalAlpha = 1; }
      this.hud(g);
    },
    counter(g, x0, x1, y) {   // la barra de madera en tres trozos: extremo, paneles repetidos, extremo
      const b = im('assets/tapper/barra.webp'), H = 34, top = y - 9;
      if (!ok(b)) { g.fillStyle = '#713f12'; g.fillRect(x0, y - 6, x1 - x0, 22); return; }
      const k = H / b.naturalHeight, cap = 70, mid0 = cap, mid1 = b.naturalWidth - cap, cw = cap * k, mw = (mid1 - mid0) * k;
      g.drawImage(b, 0, 0, cap, b.naturalHeight, x0, top, cw, H);
      for (let x = x0 + cw; x < x1 - cw; x += mw) { const w = Math.min(mw, x1 - cw - x); g.drawImage(b, mid0, 0, w / k, b.naturalHeight, x, top, w, H); }
      g.drawImage(b, b.naturalWidth - cap, 0, cap, b.naturalHeight, x1 - cw, top, cw, H);
    },
    drawSplash(g) {
      const pi = im('assets/tapper/portada.webp');
      if (ok(pi)) g.drawImage(pi, 0, 0, LW, LH); else { g.fillStyle = '#2a1a12'; g.fillRect(0, 0, LW, LH); }
      const gr = g.createLinearGradient(0, 0, 0, LH); gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(0.4, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.6)'); g.fillStyle = gr; g.fillRect(0, 0, LW, LH);
      g.textAlign = 'center'; g.font = 'bold 44px "Chakra Petch",sans-serif'; g.fillStyle = '#000'; g.fillText('EL CHATO A TOPE', LW / 2 + 3, 64); g.fillStyle = '#fbbf24'; g.fillText('EL CHATO A TOPE', LW / 2, 61);
      g.font = 'bold 16px "Share Tech Mono",monospace'; g.fillStyle = '#fde68a'; g.fillText('NOCHE DE PARTIDO · BAR EL CHATO · 1984', LW / 2, 84);
      if (((performance.now() / 400) | 0) % 2) { g.font = 'bold 16px "Chakra Petch",sans-serif'; g.fillStyle = '#fff'; g.fillText('🍺 CAÑA PARA EMPEZAR', LW / 2, LH - 22); }
    },
    mug(g, x, y, full) {
      const mi = im(full ? 'assets/tapper/cana.webp' : 'assets/tapper/vacio.webp');
      if (ok(mi)) { const h = full ? 24 : 22, w = mi.naturalWidth * h / mi.naturalHeight; g.drawImage(mi, x - w / 2, y - h + 2, w, h); return; }
      g.fillStyle = full ? 'rgba(234,179,8,0.95)' : 'rgba(200,220,230,0.45)'; g.fillRect(x - 6, y - 16, 12, 16);
      if (full) { g.fillStyle = '#fffbeb'; g.fillRect(x - 7, y - 19, 14, 5); }
      g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 1.5; g.strokeRect(x - 6, y - 16, 12, 16); g.beginPath(); g.arc(x + 8, y - 8, 4, -1.3, 1.3); g.stroke();
    },
    hud(g) {
      g.fillStyle = 'rgba(0,0,0,0.62)'; g.fillRect(0, 0, LW, 30);
      g.font = 'bold 16px "Chakra Petch",sans-serif'; g.textAlign = 'left'; g.fillStyle = '#e7e5e4';
      for (let i = 0; i < 3; i++) { g.globalAlpha = i < this.lives ? 1 : 0.25; g.fillText('🍺', 10 + i * 24, 20); } g.globalAlpha = 1;
      g.fillStyle = '#fde68a'; g.fillText(`RONDA ${this.level} · QUEDAN ${this.toSpawn + this.cust.length}`, 100, 20);
      g.textAlign = 'right'; g.fillStyle = '#4ade80'; g.fillText(`💰 ${this.tips}`, LW - 190, 20); g.fillStyle = '#e7e5e4'; g.font = 'bold 16px "Share Tech Mono",monospace'; g.fillText(String(this.score).padStart(6, '0'), LW - 110, 20);
      if (this.combo >= 3) { g.textAlign = 'left'; g.font = 'bold 15px "Chakra Petch",sans-serif'; g.fillStyle = '#fb923c'; g.fillText('🔥 COMBO ' + this.combo, 10, 48); }
      if (this.hint > 0 && this.level === 1) { g.globalAlpha = Math.min(1, this.hint); g.fillStyle = 'rgba(0,0,0,0.62)'; g.fillRect(40, LH - 34, LW - 80, 26); g.textAlign = 'center'; g.font = 'bold 13px "Chakra Petch",sans-serif'; g.fillStyle = '#fde68a'; g.fillText('CAÑA en el grifo · recoge los vasos vacíos · 💰 propinas · litrona SOLO a los matones', LW / 2, LH - 16); g.globalAlpha = 1; }
      if (this.txt) { const t = this.txt, a = Math.min(1, (t.ttl - t.t) * 3); g.globalAlpha = a; g.textAlign = 'center'; g.font = 'bold 26px "Chakra Petch",sans-serif'; g.fillStyle = '#000'; g.fillText(t.txt, LW / 2 + 2, 82); g.fillStyle = t.col; g.fillText(t.txt, LW / 2, 80); g.globalAlpha = 1; }
    }
  };
  window.Tapper = T;

  // ---------- en el bar: un botón más en la carta de la barra ----------
  const Mision = {
    best: 0, cd: 0,
    go() {
      try { closeModal(); } catch (e) { }
      if (this.cd > Date.now()) { showToast(`🍺 El Chato ya tiene ayuda. Vuelve en ${Math.ceil((this.cd - Date.now()) / 1000)} s`); return; }
      T.start({ onEnd: (win, info) => {
        const G = Game, P = G.player, pay = Math.min(1200, Math.round(info.score / 25 / 5) * 5) + info.tips, rec = info.score > this.best;
        if (rec) this.best = info.score; this.cd = Date.now() + 60000;
        P.pelas += pay; G.addRespect(Math.min(40, 5 + info.level * 5)); if (typeof Fama !== 'undefined' && info.level >= 3) Fama.add(2, 'la barra del Chato');
        if (pay) AudioEngine.playCash();
        openModal('🍺 CIERRE DE CAJA', `<p style="margin:0 0 8px"><i>El Chato:</i> "${info.level >= 4 ? 'Chaval, te quedas de encargado cuando quieras.' : info.level >= 2 ? 'No está mal. Hoy no ha volado ni un taburete.' : 'Más vasos rotos que cañas servidas. Mañana friegas tú.'}"</p>
          <p style="margin:0;font-size:13px;color:#a8a29e">Ronda ${info.level} · ${info.score} puntos${rec ? ' · <b style="color:#fbbf24">¡RÉCORD!</b>' : ''}<br>Combo máx. ${info.combo || 0}<br>Jornal + propinas: <b style="color:#4ade80">+${pay} PTA</b><br>🏆 Récord: ${this.best}</p>`,
          `<button class="btn-84 btn-green" onclick="closeModal()">▶ SEGUIR</button>`);
        try { G.stat('barraChato'); G.saveGame(true); } catch (e) { }
      } });
    }
  };
  window.TapperMision = Mision;

  const boot = () => {
    if (typeof Game === 'undefined' || !Game.update || typeof CharArt === 'undefined' || !window.Bar) return setTimeout(boot, 300);
    const w = (o, k, fn) => { const f = o[k]; o[k] = function (...a) { return fn.call(this, f, ...a); }; };
    w(Game, 'update', function (o, dt) { if (T.on) return; return o.call(this, dt); });
    w(Game, 'render', function (o, ...a) { if (T.on) return; return o.apply(this, a); });
    w(window.Bar, 'menu', function (o, ...a) {
      const r = o.apply(this, a);
      const act = document.getElementById('modalActions');
      if (act && /BARRA/.test((document.getElementById('modalTitle') || {}).textContent || '')) act.insertAdjacentHTML('beforeend', ` <button class="btn-84 btn-blue" style="display:block;width:100%;margin-top:6px" onclick="TapperMision.go()">🍻 ECHAR UNA MANO DETRÁS DE LA BARRA${Mision.best ? ` · récord ${Mision.best}` : ''}</button>`);
      return r;
    });
    w(Game, 'saveExtra', function (o) { const r = o.call(this) || {}; r.tapper = { b: Mision.best }; return r; });
    w(Game, 'loadExtra', function (o, e) { o.call(this, e); Mision.best = (e && e.tapper && e.tapper.b) || 0; });
    w(Game, 'init', function (o, ...a) { Mision.best = 0; Mision.cd = 0; return o.apply(this, a); });
  };
  boot();
})();
