/* ===== LA HUIDA: minijuego de atraco y persecución (pantalla propia, en vertical) =====
   «EL GOLPE EXPRÉS»: revientas la caja de la sucursal (tres toques en el momento justo) y sales pitando
   por la Ronda hasta el piso franco con la pasma detrás. Sencillo de jugar, difícil de dominar.
   - Fase 1, LA CAJA: la aguja gira; toca cuando pase por la zona verde. Cada fallo acerca la alarma.
     Cuanto mejor lo hagas, más botín de salida y menos policía al empezar.
   - Fase 2, LA HUIDA: carretera vertical. Esquiva el tráfico, rózalo para ganar estilo (¡POR LOS PELOS!),
     recoge sacas 💰, llaves 🔧, nitro ⚡ y chinchetas 📌. NITRO para escapar, CHINCHETAS para pinchar
     a los Zetas que te siguen. Cuidado con los controles: solo dejan un carril libre.
   - Llegas al piso franco (2,5 km) con el coche entero = te quedas con todo. Si te paran, lo pierdes.
   - Coches: vista Norte (desde atrás) de los atlas de 8 direcciones que ya hay. Funciona en vertical y en horizontal.
   API: Huida.start({ onEnd(win, info) }) · Huida.on                                                              */
(function () {
  'use strict';
  const W = 360, H = 640, ROAD_L = 62, LANES = 4, LANE_W = 59, ROAD_R = ROAD_L + LANES * LANE_W, PY = 500, GOAL = 2500;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[(Math.random() * a.length) | 0];
  const sfx = (f, t, d, v, s) => { try { AudioEngine.playOneShot(f, t, d, v, s); } catch (e) { } };
  const laneX = (l) => ROAD_L + LANE_W * (l + 0.5);
  const IMG = {}, im = (s) => IMG[s] || (IMG[s] = CharArt.load(s)), ok = (i) => CharArt.ok(i);
  const PACK = { seat1430: 's1430', dyane6: 'dyane', r5copa: 'r5copa', taxi: 'taxi', seat600: 'seat600', seat127: 'seat127', r4l: 'r4l', c2cv: 'c2cv', zeta: 'zeta', seat131p: 'seat131p', avia: 'ebro', bus: 'pegaso', santana: 'santana', lechera: 'lechera', solara: 'solara' };
  const CIVIL = ['seat600', 'seat127', 'r4l', 'c2cv', 'dyane6', 'taxi', 'solara', 'avia', 'lechera'];

  const H_ = {
    on: false, el: null, cv: null, g: null, R: 1, keys: {}, btn: {}, prev: {}, drag: null,
    start(cfg) {
      if (this.on || (window.Lucha && Lucha.on) || (window.Arena && Arena.on) || (window.Vigilante && Vigilante.on)) return false;
      this.cfg = cfg || {}; this.on = true; this.build();
      const G = Game, ch = G.getChar(), v = G.player.inVehicle;
      this.carKey = (v && PACK[v.specKey]) ? v.specKey : (ch.id === 'angel' ? 'r5copa' : 'seat1430');
      this.volante = (ch.stats && ch.stats.volante) || 5; this.mana = (ch.stats && ch.stats.mana) || 5;
      this.ph = 'caja'; this.t = 0; this.fx = []; this.txt = null;
      this.caja = { ang: 0, sp: 3.2 + rnd(0, 0.6), zone: rnd(0, 6.28), zw: 0.5 + this.mana * 0.035, hits: 0, miss: 0, alarm: 14, flash: 0 };
      Object.values(PACK).forEach(k => DIR_VEH_PACKS[k] && im(DIR_VEH_PACKS[k].src));
      ['assets/env/roof_bloque.webp', 'assets/env/roof_modernista.webp', 'assets/env/roof_nave.webp', 'assets/env/tile_acera.webp'].forEach(im);
      this.el.style.display = 'flex'; this.fit(); this.keys = {}; this.btn = {}; this.prev = {}; this.last = performance.now();
      this.say('¡A REVENTAR LA CAJA!', '#fbbf24', 1.6);
      requestAnimationFrame(t => this.loop(t)); return true;
    },
    startRun() {
      const c = this.caja, good = c.hits - c.miss * 0.5;
      this.ph = 'run'; this.t = 0; this.dist = 0; this.v = 250; this.boost = 0; this.nitro = 40; this.pins = 2 + (good >= 3 ? 1 : 0);
      this.hp = 100; this.loot = Math.round((400 + c.hits * 150 - c.miss * 80) / 50) * 50; this.style = 0; this.combo = 0; this.comboT = 0;
      this.heat = c.alarm <= 0 ? 3 : (c.miss ? 2 : 1); this.px = laneX(1); this.vx = 0; this.tilt = 0;
      this.cars = []; this.cops = []; this.items = []; this.drops = []; this.spawnC = 0.6; this.spawnI = 1.5; this.copT = 3; this.blockAt = 700; this.roadY = 0; this.shake = 0; this.inv = 0;
      this.say('¡PISA A FONDO!', '#4ade80', 1.4);
    },
    finish(win) {
      if (!this.on) return; this.on = false; this.el.style.display = 'none';
      try { AudioEngine.updateSiren && AudioEngine.updateSiren(false); } catch (e) { }
      try { if (this.cfg.onEnd) this.cfg.onEnd(win, { loot: win ? (this.loot || 0) : 0, style: this.style || 0, dist: Math.round(this.dist || 0), hp: Math.round(this.hp || 0) }); } catch (e) { console.error(e); }
      try { Game.updateHud(); } catch (e) { }
    },

    // ---------- DOM ----------
    build() {
      if (this.el) return;
      const st = document.createElement('style');
      st.textContent = `#huida{position:fixed;inset:0;z-index:100000;background:#050407;display:none;align-items:center;justify-content:center;touch-action:none;user-select:none;-webkit-user-select:none;font-family:"Chakra Petch",sans-serif}
#huida canvas{display:block;background:#000;touch-action:none}
#huida .hx{position:absolute;top:8px;right:8px;z-index:2;border:1px solid #78716c;background:rgba(0,0,0,.6);color:#d6d3d1;border-radius:8px;padding:5px 9px;font:12px "Share Tech Mono",monospace}
#huida .hb{position:absolute;bottom:18px;width:76px;height:76px;border-radius:50%;background:rgba(24,21,19,.86);border:3px solid #c28b44;color:#fff4de;font:700 11px/1.1 "Chakra Petch",sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;box-shadow:0 4px 10px rgba(0,0,0,.75);z-index:2}
#huida .hb.on{transform:scale(.92);filter:brightness(1.35)}
#huida .hb.n{right:16px;border-color:#38bdf8} #huida .hb.c{right:102px;border-color:#f87171;width:66px;height:66px;bottom:24px}
#huida .hk{position:absolute;bottom:4px;left:0;right:0;color:#a8a29e;font:11px "Share Tech Mono",monospace;text-align:center;pointer-events:none}`;
      document.head.appendChild(st);
      const el = document.createElement('div'); el.id = 'huida';
      el.innerHTML = `<canvas></canvas><button class="hx">🏳 RENDIRSE</button><div class="hb c" data-k="pins">📌<br>CHINCHE</div><div class="hb n" data-k="nitro">⚡<br>NITRO</div><div class="hk">← → o A/D volante · W/espacio nitro · S chinchetas · en la caja: espacio o toca</div>`;
      document.body.appendChild(el); this.el = el; this.cv = el.querySelector('canvas'); this.g = this.cv.getContext('2d');
      el.querySelector('.hx').addEventListener('click', () => { if (confirm('¿Te rindes? Pierdes el botín.')) this.finish(false); });
      el.querySelectorAll('.hb').forEach(b => {
        const k = b.dataset.k, on = (e) => { e.preventDefault(); e.stopPropagation(); this.btn[k] = true; b.classList.add('on'); }, off = () => { this.btn[k] = false; b.classList.remove('on'); };
        b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off);
      });
      // volante táctil: arrastra el dedo en horizontal por la pantalla; en la caja, tocar = golpe
      this.cv.addEventListener('pointerdown', e => { e.preventDefault(); this.drag = { id: e.pointerId, x: e.clientX, px: this.px }; this.btn.tap = true; try { this.cv.setPointerCapture(e.pointerId); } catch (x) { } });
      this.cv.addEventListener('pointermove', e => { if (!this.drag || this.drag.id !== e.pointerId || this.ph !== 'run') return; const r = this.cv.getBoundingClientRect(); this.target = clamp(this.drag.px + (e.clientX - this.drag.x) * W / r.width * 1.25, ROAD_L + 14, ROAD_R - 14); });
      const up = () => { this.drag = null; this.target = null; this.btn.tap = false; };
      this.cv.addEventListener('pointerup', up); this.cv.addEventListener('pointercancel', up);
      const KM = { KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', KeyW: 'nitro', ArrowUp: 'nitro', Space: 'tap', KeyS: 'pins', ArrowDown: 'pins', KeyK: 'pins', KeyJ: 'nitro', Enter: 'tap' };
      window.addEventListener('keydown', (e) => { if (!this.on) return; const k = KM[e.code]; if (k) { this.keys[k] = true; if (k === 'tap' && this.ph === 'run') this.keys.nitro = true; e.preventDefault(); } e.stopImmediatePropagation(); }, true);
      window.addEventListener('keyup', (e) => { if (!this.on) return; const k = KM[e.code]; if (k) { this.keys[k] = false; if (k === 'tap') this.keys.nitro = false; } e.stopImmediatePropagation(); }, true);
      window.addEventListener('resize', () => { if (this.on) this.fit(); });
    },
    fit() {
      const vw = window.innerWidth, vh = window.innerHeight, touch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
      let h = vh - (touch ? 0 : 24), w = h * W / H; if (w > vw) { w = vw; h = w * H / W; }
      const dpr = Math.min(2.5, window.devicePixelRatio || 1), R = w * dpr / W;
      this.cv.style.width = w + 'px'; this.cv.style.height = h + 'px'; this.cv.width = Math.round(W * R); this.cv.height = Math.round(H * R); this.R = R;
      this.el.querySelector('.hk').style.display = touch ? 'none' : 'block';
      const showB = this.ph === 'run'; this.el.querySelectorAll('.hb').forEach(b => { b.style.display = showB ? 'flex' : 'none'; });
    },
    inp(k) { return !!(this.keys[k] || this.btn[k]); },
    pressed(k) { return this.inp(k) && !this.prev[k]; },
    say(txt, col, ttl) { this.txt = { txt, col: col || '#fff', t: 0, ttl: ttl || 1.2 }; },
    pop(x, y, txt, col) { this.fx.push({ k: 'txt', x, y, txt, col, t: 0, ttl: 0.9 }); },

    loop(t) {
      if (!this.on) return;
      const dt = Math.min(0.05, (t - this.last) / 1000 || 0.016); this.last = t;
      this.update(dt); this.render();
      ['left', 'right', 'nitro', 'pins', 'tap'].forEach(k => this.prev[k] = this.inp(k));
      requestAnimationFrame(tt => this.loop(tt));
    },
    update(dt) {
      this.t += dt; if (this.txt) { this.txt.t += dt; if (this.txt.t > this.txt.ttl) this.txt = null; }
      this.fx = this.fx.filter(f => (f.t += dt) < f.ttl);
      if (this.endT) { this.endT -= dt; if (this.endT <= 0) { const w = this.won; this.endT = 0; this.finish(w); } return; }
      if (this.ph === 'caja') return this.updCaja(dt);
      this.updRun(dt);
    },

    // ---------- fase 1: la caja ----------
    updCaja(dt) {
      const c = this.caja; c.ang = (c.ang + c.sp * dt) % (Math.PI * 2); c.alarm -= dt; if (c.flash > 0) c.flash -= dt;
      if (this.pressed('tap') || this.pressed('nitro') || this.pressed('pins')) {
        let d = Math.abs(((c.ang - c.zone) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
        if (d < c.zw / 2) { c.hits++; sfx(880 + c.hits * 220, 'square', 0.08, 0.05); this.say(['¡CLIC!', '¡CLAC!', '¡ABIERTA!'][c.hits - 1] || '¡CLIC!', '#4ade80', 0.8); c.zone = rnd(0, 6.28); c.sp *= 1.25; c.zw *= 0.9; }
        else { c.miss++; c.alarm -= 3; c.flash = 0.4; sfx(140, 'sawtooth', 0.2, 0.06, 80); this.say('¡FALLO! −3 s', '#f87171', 0.7); }
      }
      if (c.hits >= 3) { this.startRun(); this.fit(); return; }
      if (c.alarm <= 0) { this.say('¡ALARMA! A CORRER CON LO QUE HAYA', '#f87171', 1.6); try { AudioEngine.updateSiren && AudioEngine.updateSiren(true); } catch (e) { } this.startRun(); this.fit(); }
    },

    // ---------- fase 2: la huida ----------
    updRun(dt) {
      if (this.comboT > 0) { this.comboT -= dt; if (this.comboT <= 0) this.combo = 0; }
      if (this.inv > 0) this.inv -= dt; if (this.shake > 0) this.shake -= dt;
      // dificultad: más velocidad y más calentón con la distancia
      const base = 250 + Math.min(230, this.dist * 0.075), steer = 210 + this.volante * 14;
      if (this.pressed('nitro') && this.nitro >= 25 && this.boost <= 0) { this.nitro -= 25; this.boost = 2.2; sfx(90, 'sawtooth', 0.5, 0.07, 260); this.say('¡NITRO!', '#38bdf8', 0.6); }
      if (this.boost > 0) this.boost -= dt;
      const tv = base * (this.boost > 0 ? 1.55 : 1); this.v += (tv - this.v) * Math.min(1, dt * 2.5);
      this.dist += this.v * dt * 0.1; this.roadY = (this.roadY + this.v * dt) % 80;
      this.heat = Math.max(this.heat, 1 + Math.min(4, (this.dist / 700) | 0));
      // volante
      let ax = 0; if (this.inp('left')) ax -= 1; if (this.inp('right')) ax += 1;
      if (this.target != null) { const d = this.target - this.px; this.vx = clamp(d * 9, -steer * 1.4, steer * 1.4); }
      else this.vx += ((ax * steer) - this.vx) * Math.min(1, dt * 9);
      this.px = clamp(this.px + this.vx * dt, ROAD_L + 14, ROAD_R - 14); this.tilt = this.vx / steer * 0.18;
      if (this.pressed('pins')) { if (this.pins > 0) { this.pins--; this.drops.push({ x: this.px, y: PY + 40, t: 0 }); sfx(1800, 'square', 0.05, 0.03, 1200); this.say('📌 CHINCHETAS', '#fca5a5', 0.6); } else this.say('SIN CHINCHETAS', '#a8a29e', 0.5); }
      // aparecer cosas
      this.spawnC -= dt; if (this.spawnC <= 0) { this.spawnC = rnd(0.45, 1.0) * (300 / this.v) * 1.6; this.spawnCar(); }
      this.spawnI -= dt; if (this.spawnI <= 0) { this.spawnI = rnd(1.0, 2.0); this.spawnItem(); }
      this.copT -= dt; if (this.copT <= 0) { this.copT = rnd(6, 10) / Math.sqrt(this.heat); if (this.cops.length < Math.min(3, this.heat)) this.cops.push({ x: laneX(pick([0, 1, 2, 3])), y: H + 60, vy: -rnd(40, 90), key: pick(['zeta', 'seat131p']), hp: 2, spin: 0, ram: 0 }); }
      if (this.dist > this.blockAt && this.dist < GOAL - 250) { this.blockAt += rnd(650, 900); this.spawnBlock(); }
      const rel = this.v;
      // tráfico
      for (const c of this.cars) {
        c.y += (rel - c.sp) * dt;
        if (c.block) continue;
        const dx = Math.abs(c.x - this.px), dy = Math.abs(c.y - PY);
        if (dx < (c.w + 26) / 2 && dy < (c.h + 46) / 2) this.crash(c);
        else if (!c.near && dy < 30 && dx < (c.w + 26) / 2 + 12) { c.near = true; this.combo++; this.comboT = 2; const s = 40 * Math.min(6, this.combo); this.style += s; this.pop(this.px, PY - 50, `¡POR LOS PELOS! +${s}`, '#fde68a'); sfx(1200, 'triangle', 0.06, 0.03); }
      }
      // controles de policía
      for (const c of this.cars) if (c.block) { const dx = Math.abs(c.x - this.px), dy = Math.abs(c.y - PY); if (dx < (c.w + 22) / 2 && dy < (c.h + 40) / 2) this.crash(c, 20); }
      // pasma
      for (const k of this.cops) {
        if (k.spin > 0) { k.spin -= dt; k.y += (rel + 120) * dt; k.x += k.sx * dt; continue; }
        const want = this.px + (k.y < PY - 40 ? 0 : 0), tx = clamp(want, ROAD_L + 14, ROAD_R - 14);
        const lat = (70 + this.heat * 12) * dt; k.x += clamp(tx - k.x, -lat, lat); if (k.ram > 0) k.ram -= dt;
        const close = k.y - PY;   // >0 detrás
        k.vy = close > 70 ? -(80 + this.heat * 20) - (this.boost > 0 ? -140 : 0) : (close > -60 ? -20 : 60);
        k.y += k.vy * dt + (this.boost > 0 ? 90 * dt : 0);
        if (k.ram <= 0 && Math.abs(k.x - this.px) < 26 && Math.abs(k.y - PY) < 48 && this.inv <= 0) { this.hit(6 + this.heat, '¡TE EMBISTEN!'); k.y += 90; k.ram = 2.6; this.inv = 0.9; }
        for (const d of this.drops) if (!d.used && Math.abs(d.x - k.x) < 26 && Math.abs(d.y - k.y) < 34) { d.used = true; k.spin = 1.4; k.sx = rnd(-160, 160); this.style += 150; this.loot += 50; this.pop(k.x, k.y - 30, '¡PINCHAZO! +150', '#fca5a5'); sfx(700, 'sawtooth', 0.3, 0.05, 90); }
        for (const c of this.cars) if (!c.block && Math.abs(c.x - k.x) < 30 && Math.abs(c.y - k.y) < 44) { k.spin = 1.2; k.sx = (k.x < c.x ? -1 : 1) * 140; this.style += 100; this.pop(k.x, k.y - 30, '¡ZETA FUERA! +100', '#fdba74'); sfx(160, 'sawtooth', 0.2, 0.06, 60); break; }
      }
      for (const d of this.drops) d.y += rel * dt;   // las chinchetas se quedan en el asfalto (se mueven con la carretera)
      // objetos
      for (const it of this.items) {
        it.y += rel * dt;
        if (!it.got && Math.abs(it.x - this.px) < 26 && Math.abs(it.y - PY) < 34) {
          it.got = true; sfx(1500, 'triangle', 0.08, 0.04, 2200);
          if (it.k === 'saca') { const v = 60 + (this.combo >= 3 ? 40 : 0); this.loot += v; this.pop(it.x, it.y - 20, `💰 +${v}`, '#4ade80'); }
          else if (it.k === 'llave') { this.hp = Math.min(100, this.hp + 25); this.pop(it.x, it.y - 20, '🔧 +25', '#93c5fd'); }
          else if (it.k === 'nitro') { this.nitro = Math.min(100, this.nitro + 35); this.pop(it.x, it.y - 20, '⚡ +35', '#38bdf8'); }
          else { this.pins = Math.min(5, this.pins + 2); this.pop(it.x, it.y - 20, '📌 +2', '#fca5a5'); }
        }
      }
      this.cars = this.cars.filter(c => c.y < H + 120 && c.y > -200);
      this.cops = this.cops.filter(k => k.y < H + 160 && k.y > -160 && k.x > 0 && k.x < W);
      this.items = this.items.filter(i => i.y < H + 40 && !i.got);
      this.drops = this.drops.filter(d => d.y < H + 40 && !d.used);
      if (this.hp <= 0 && !this.endT) { this.won = false; this.endT = 2.2; this.say('¡TE HAN TRINCADO!', '#f87171', 2.2); sfx(80, 'sawtooth', 0.8, 0.08, 40); try { AudioEngine.updateSiren && AudioEngine.updateSiren(false); } catch (e) { } }
      if (this.dist >= GOAL && !this.endT) { this.won = true; this.endT = 2.4; this.loot += Math.round(this.style / 4 / 50) * 50; this.say('¡AL PISO FRANCO!', '#4ade80', 2.4); sfx(660, 'square', 0.4, 0.06, 990); try { AudioEngine.updateSiren && AudioEngine.updateSiren(false); } catch (e) { } }
    },
    spawnCar() {
      const free = [0, 1, 2, 3].filter(l => !this.cars.some(c => Math.abs(c.x - laneX(l)) < 20 && c.y < 120));
      if (!free.length) return;
      const key = pick(CIVIL), big = key === 'avia' || key === 'lechera';
      this.cars.push({ x: laneX(pick(free)) + rnd(-4, 4), y: -90, sp: rnd(90, 170), key, w: big ? 32 : 28, h: big ? 62 : 50 });
    },
    spawnItem() {
      const l = pick([0, 1, 2, 3]); if (this.cars.some(c => Math.abs(c.x - laneX(l)) < 20 && c.y < 60)) return;
      const r = Math.random(), k = r < 0.5 ? 'saca' : (r < 0.65 ? 'nitro' : (r < 0.86 ? 'llave' : 'pins'));
      this.items.push({ x: laneX(l), y: -40, k });
    },
    spawnBlock() {
      const gap = pick([0, 1, 2, 3]);
      if (this.cars.some(c => c.block && c.y < 200)) return;   // nunca dos controles seguidos
      this.cars = this.cars.filter(c => !(Math.abs(c.x - laneX(gap)) < 24 && c.y < 120));   // el hueco siempre libre
      for (let l = 0; l < LANES; l++) if (l !== gap) this.cars.push({ x: laneX(l), y: -120, sp: 0, key: 'zeta', w: 34, h: 50, block: true, rot: Math.PI / 2 * (l % 2 ? 1 : -1) * 0.5 });
      this.say('¡CONTROL! BUSCA EL HUECO', '#f87171', 1.4);
    },
    crash(c, dmg) {
      if (this.inv > 0) return;
      this.hit(dmg || 10, c.block ? '¡CONTRA EL CONTROL!' : '¡PIÑAZO!'); this.inv = 0.8; this.combo = 0;
      if (!c.block) { c.y -= 40; c.sp = Math.max(0, c.sp - 60); }
      this.v *= 0.6;
    },
    hit(d, msg) { this.hp -= d; this.shake = 0.35; this.fx.push({ k: 'boom', x: this.px, y: PY - 20, t: 0, ttl: 0.4 }); sfx(120, 'sawtooth', 0.25, 0.08, 50); this.say(msg, '#fca5a5', 0.6); },

    // ---------- dibujo ----------
    car(g, key, x, y, rot, s, siren) {
      const P = DIR_VEH_PACKS[PACK[key]]; if (!P) { g.fillStyle = '#888'; g.fillRect(x - 13, y - 24, 26, 48); return; }
      const i = im(P.src), FW = P.fw || 160, FH = P.fh || 144, k = (s || 1) * (key === 'bus' ? 0.5 : 0.62);
      g.save(); g.translate(x, y); if (rot) g.rotate(rot);
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(4, 6, 17 * (s || 1), 27 * (s || 1), 0, 0, 7); g.fill();
      if (ok(i)) g.drawImage(i, 2 * FW, FH, FW, FH, -FW * k / 2, -FH * k * 0.62, FW * k, FH * k);
      if (siren) { const on = ((performance.now() / 120) | 0) % 2; g.globalCompositeOperation = 'lighter'; g.fillStyle = on ? 'rgba(80,160,255,0.85)' : 'rgba(255,60,60,0.85)'; g.beginPath(); g.arc(on ? -6 : 6, -14, 5, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; }
      g.restore();
    },
    drawRoad(g) {
      // aceras y tejados a los lados (parallax: los tejados van un poco más lentos)
      const roofs = ['assets/env/roof_bloque.webp', 'assets/env/roof_modernista.webp', 'assets/env/roof_nave.webp'];
      g.fillStyle = '#1b1714'; g.fillRect(0, 0, W, H);
      const sy = (this.dist * 10 * 0.85) % 140;
      for (let side = 0; side < 2; side++) for (let j = -1; j < 6; j++) {
        const i = im(roofs[(j + side * 2 + 100 + Math.floor(this.dist * 10 * 0.85 / 140)) % 3]), x = side ? ROAD_R + 18 : 0, w = side ? W - ROAD_R - 18 : ROAD_L - 18, y = j * 140 + sy - 140;
        if (ok(i)) g.drawImage(i, 0, 0, i.naturalWidth, i.naturalHeight, x, y + 4, w, 132); else { g.fillStyle = '#3b2f28'; g.fillRect(x, y + 4, w, 132); }
      }
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, 0, ROAD_L - 18, H); g.fillRect(ROAD_R + 18, 0, W - ROAD_R - 18, H);
      const ac = im('assets/env/tile_acera.webp');
      for (const x of [ROAD_L - 18, ROAD_R]) { if (ok(ac)) { for (let y = -64 + (this.roadY % 64); y < H; y += 64) g.drawImage(ac, x, y, 18, 64); } else { g.fillStyle = '#6b6560'; g.fillRect(x, 0, 18, H); } }
      g.fillStyle = '#2b2a2e'; g.fillRect(ROAD_L, 0, ROAD_R - ROAD_L, H);
      g.fillStyle = 'rgba(255,255,255,0.03)'; for (let y = -80 + this.roadY; y < H; y += 80) g.fillRect(ROAD_L, y, ROAD_R - ROAD_L, 40);
      g.fillStyle = '#e7e5e4'; for (let l = 1; l < LANES; l++) for (let y = -80 + this.roadY; y < H; y += 80) g.fillRect(ROAD_L + l * LANE_W - 2, y, 4, 38);
      g.fillStyle = '#fbbf24'; g.fillRect(ROAD_L + 2, 0, 3, H); g.fillRect(ROAD_R - 5, 0, 3, H);
      // meta: el portal del piso franco
      const toGo = (GOAL - this.dist) * 10, gy = PY - toGo;
      if (gy > -60 && gy < H) { g.fillStyle = '#16a34a'; g.fillRect(ROAD_L, gy - 10, ROAD_R - ROAD_L, 20); g.fillStyle = '#fff'; g.font = 'bold 14px "Chakra Petch",sans-serif'; g.textAlign = 'center'; g.fillText('🏠 PISO FRANCO', W / 2, gy + 5); }
    },
    render() {
      const g = this.g, R = this.R; g.setTransform(R, 0, 0, R, 0, 0);
      if (this.ph === 'caja') return this.drawCaja(g);
      const sh = this.shake > 0 ? rnd(-3, 3) : 0; g.save(); g.translate(sh, sh * 0.6);
      this.drawRoad(g);
      for (const d of this.drops) { g.fillStyle = '#d6d3d1'; for (let i = 0; i < 7; i++) g.fillRect(d.x - 16 + i * 5, d.y + ((i * 7) % 5) - 2, 2, 3); }
      for (const it of this.items) { const b = Math.sin(this.t * 6 + it.x) * 2; g.font = '22px sans-serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(it.x, it.y + 12, 11, 4, 0, 0, 7); g.fill(); g.fillText({ saca: '💰', llave: '🔧', nitro: '⚡', pins: '📌' }[it.k], it.x, it.y + 8 + b); }
      for (const c of this.cars) this.car(g, c.key, c.x, c.y, c.rot || 0, c.key === 'avia' || c.key === 'lechera' ? 1.12 : 1, c.block);
      for (const k of this.cops) this.car(g, k.key, k.x, k.y, k.spin > 0 ? this.t * 12 : 0, 1, true);
      // tú
      if (!(this.inv > 0 && ((this.inv * 20) | 0) % 2)) this.car(g, this.carKey, this.px, PY, this.tilt, 1.05, false);
      if (this.boost > 0) { g.fillStyle = 'rgba(56,189,248,0.6)'; for (let i = 0; i < 4; i++) g.fillRect(this.px - 8 + rnd(-3, 3), PY + 30 + i * 8, 5, 10 + rnd(0, 8)); g.fillRect(this.px + 4 + rnd(-3, 3), PY + 30, 5, 14); }
      if (this.hp < 40) { g.fillStyle = `rgba(80,80,80,${0.3 + Math.random() * 0.3})`; g.beginPath(); g.arc(this.px + rnd(-6, 6), PY - 30 + rnd(-4, 4), 7 + rnd(0, 5), 0, 7); g.fill(); }
      for (const f of this.fx) { const a = 1 - f.t / f.ttl; g.globalAlpha = a; if (f.k === 'txt') { g.font = 'bold 13px "Chakra Petch",sans-serif'; g.textAlign = 'center'; g.fillStyle = '#000'; g.fillText(f.txt, f.x + 1, f.y - f.t * 40 + 1); g.fillStyle = f.col; g.fillText(f.txt, f.x, f.y - f.t * 40); } else { g.fillStyle = '#fbbf24'; g.beginPath(); g.arc(f.x, f.y, 10 + f.t * 60, 0, 7); g.fill(); } g.globalAlpha = 1; }
      // destello azul de las sirenas por detrás
      if (this.cops.some(k => k.spin <= 0)) { const on = ((performance.now() / 200) | 0) % 2; const gr = g.createLinearGradient(0, H, 0, H - 160); gr.addColorStop(0, on ? 'rgba(59,130,246,0.25)' : 'rgba(239,68,68,0.2)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, H - 160, W, 160); }
      g.restore();
      this.hud(g);
    },
    hud(g) {
      g.fillStyle = 'rgba(0,0,0,0.62)'; g.fillRect(0, 0, W, 54);
      g.font = 'bold 12px "Chakra Petch",sans-serif'; g.textAlign = 'left'; g.fillStyle = '#4ade80'; g.fillText(`💰 ${this.loot} PTA`, 8, 16);
      g.fillStyle = '#fde68a'; g.fillText(`ESTILO ${this.style}`, 8, 32); if (this.combo > 1) { g.fillStyle = '#fbbf24'; g.fillText(`×${this.combo}`, 104, 32); }
      g.textAlign = 'right'; g.fillStyle = '#e7e5e4'; g.fillText('★'.repeat(this.heat) + '☆'.repeat(Math.max(0, 5 - this.heat)), W - 8, 16);
      g.fillStyle = '#fca5a5'; g.fillText(`📌 ${this.pins}`, W - 8, 32);
      // barras: coche, nitro, distancia
      g.fillStyle = '#3f1d1d'; g.fillRect(150, 8, 100, 7); g.fillStyle = this.hp > 40 ? '#22c55e' : '#ef4444'; g.fillRect(150, 8, 100 * clamp(this.hp / 100, 0, 1), 7);
      g.fillStyle = '#0c2a3a'; g.fillRect(150, 19, 100, 5); g.fillStyle = '#38bdf8'; g.fillRect(150, 19, this.nitro, 5);
      g.font = '9px "Share Tech Mono",monospace'; g.textAlign = 'center'; g.fillStyle = '#a8a29e'; g.fillText('COCHE · NITRO', 200, 34);
      g.fillStyle = '#292524'; g.fillRect(8, 42, W - 16, 6); g.fillStyle = '#4ade80'; g.fillRect(8, 42, (W - 16) * clamp(this.dist / GOAL, 0, 1), 6);
      g.fillStyle = '#fff'; g.font = '10px sans-serif'; g.fillText('🏠', W - 12, 50); g.fillText('🚗', 8 + (W - 22) * clamp(this.dist / GOAL, 0, 1) + 6, 50);
      if (this.txt) { const t = this.txt, a = Math.min(1, (t.ttl - t.t) * 3); g.globalAlpha = a; g.textAlign = 'center'; g.font = 'bold 22px "Chakra Petch",sans-serif'; g.fillStyle = '#000'; g.fillText(t.txt, W / 2 + 2, 172); g.fillStyle = t.col; g.fillText(t.txt, W / 2, 170); g.globalAlpha = 1; }
    },
    drawCaja(g) {
      const c = this.caja, cx = W / 2, cy = 300, r = 110;
      g.fillStyle = c.flash > 0 ? '#3b0d0d' : '#14110f'; g.fillRect(0, 0, W, H);
      const al = ((performance.now() / 300) | 0) % 2 && c.alarm < 6; g.fillStyle = al ? 'rgba(239,68,68,0.25)' : 'rgba(0,0,0,0)'; g.fillRect(0, 0, W, H);
      g.textAlign = 'center'; g.fillStyle = '#fbbf24'; g.font = 'bold 20px "Chakra Petch",sans-serif'; g.fillText('LA CAJA FUERTE', cx, 80);
      g.font = '12px "Share Tech Mono",monospace'; g.fillStyle = '#a8a29e'; g.fillText('Toca cuando la aguja pase por lo verde', cx, 104);
      // puerta de la caja
      g.fillStyle = '#57534e'; g.fillRect(cx - 150, cy - 150, 300, 300); g.strokeStyle = '#292524'; g.lineWidth = 6; g.strokeRect(cx - 150, cy - 150, 300, 300);
      g.fillStyle = '#44403c'; g.beginPath(); g.arc(cx, cy, r + 14, 0, 7); g.fill();
      g.fillStyle = '#1c1917'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
      g.strokeStyle = '#22c55e'; g.lineWidth = 16; g.beginPath(); g.arc(cx, cy, r - 12, c.zone - c.zw / 2, c.zone + c.zw / 2); g.stroke();
      g.strokeStyle = '#78716c'; g.lineWidth = 2; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * (r - 4), cy + Math.sin(a) * (r - 4)); g.lineTo(cx + Math.cos(a) * (r - (i % 5 ? 10 : 18)), cy + Math.sin(a) * (r - (i % 5 ? 10 : 18))); g.stroke(); }
      g.strokeStyle = '#fbbf24'; g.lineWidth = 5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(c.ang) * (r - 6), cy + Math.sin(c.ang) * (r - 6)); g.stroke();
      g.fillStyle = '#a8a29e'; g.beginPath(); g.arc(cx, cy, 14, 0, 7); g.fill();
      for (let i = 0; i < 3; i++) { g.fillStyle = i < c.hits ? '#4ade80' : '#292524'; g.beginPath(); g.arc(cx - 40 + i * 40, cy + 180, 12, 0, 7); g.fill(); g.strokeStyle = '#78716c'; g.lineWidth = 2; g.stroke(); }
      g.font = 'bold 26px "Share Tech Mono",monospace'; g.fillStyle = c.alarm < 5 ? '#f87171' : '#fde68a'; g.fillText(`🚨 ${Math.max(0, c.alarm).toFixed(1)}`, cx, cy + 240);
      g.font = '11px "Share Tech Mono",monospace'; g.fillStyle = '#a8a29e'; g.fillText('Cuanto mejor la abras, más botín y menos pasma', cx, cy + 266);
      if (this.txt) { const t = this.txt, a = Math.min(1, (t.ttl - t.t) * 3); g.globalAlpha = a; g.font = 'bold 26px "Chakra Petch",sans-serif'; g.fillStyle = t.col; g.fillText(t.txt, cx, 150); g.globalAlpha = 1; }
    }
  };
  window.Huida = H_;

  // ---------- la misión en el mapa: la sucursal de la Caja (puerta lateral) ----------
  const Mision = {
    best: 0, n: 0, cd: 0, spot: null,
    req() { return Game.campaignStep >= 2; },
    where() { if (this.spot) return this.spot; const b = Game.buildings.find(o => o.id === 'banco_central'); let x = b ? b.x + b.w - 30 : 1100, y = b ? b.y + b.h + 20 : 975; for (let d = 0; d < 200 && Game.collidesWorld(x, y, 14); d += 8) x += 8; return (this.spot = { x, y }); },
    offer() {
      openModal('🚗 EL GOLPE EXPRÉS', `<p style="margin:0 0 8px">La puerta de atrás de la Caja se queda sin vigilante a la hora del bocadillo. Entras, revientas la caja pequeña y sales <b>pitando hasta el piso franco</b>.</p>
        <p style="margin:0 0 8px">1) <b>La caja</b>: toca cuando la aguja pase por lo verde. 2) <b>La huida</b>: esquiva coches, rózalos para ganar estilo, coge 💰 🔧 ⚡ 📌. <b>NITRO</b> para escapar, <b>CHINCHETAS</b> para la pasma. Busca el hueco en los controles.</p>
        <p style="margin:0;font-size:12px;color:#a8a29e">Te quedas con todo lo que llegue al piso franco. Si te paran, nada.${this.best ? `<br>🏆 Tu récord: ${this.best} PTA` : ''}</p>`,
        `<button class="btn-84 btn-amber" onclick="closeModal();HuidaMision.go()">🚗 AL LÍO</button> <button class="btn-84 btn-blue" onclick="closeModal()">Ahora no</button>`);
    },
    go() {
      H_.start({ onEnd: (win, info) => {
        const G = Game, P = G.player;
        if (win) {
          const rec = info.loot > this.best; if (rec) this.best = info.loot; this.n++;
          P.pelas += info.loot; G.addRespect(20 + Math.round(info.style / 100)); if (typeof Fama !== 'undefined') Fama.add(3 + Math.min(5, Math.round(info.style / 1500)), 'el golpe exprés');
          AudioEngine.playCash(); this.cd = 45;
          const med = info.loot >= 3000 ? '🥇 ORO' : info.loot >= 2000 ? '🥈 PLATA' : '🥉 BRONCE';
          openModal('🏠 ¡EN EL PISO FRANCO!', `<p style="margin:0 0 8px;font-size:18px">${med}${rec ? ' · <b style="color:#fbbf24">¡NUEVO RÉCORD!</b>' : ''}</p><p style="margin:0;font-size:13px;color:#a8a29e">+${info.loot} PTA · estilo ${info.style} · coche al ${info.hp}%<br>🏆 Récord: ${this.best} PTA</p>`,
            `<button class="btn-84 btn-amber" onclick="closeModal();HuidaMision.go()">🔁 OTRA VEZ</button> <button class="btn-84 btn-green" onclick="closeModal()">▶ SEGUIR</button>`);
          try { G.stat('golpesExpres'); G.saveGame(true); } catch (e) { }
        } else { this.cd = 20; try { G.addCalenton(1); } catch (e) { } showToast(`🚓 Te han trincado a los ${info.dist} m. El botín se queda en comisaría`); }
      } });
    }
  };
  window.HuidaMision = Mision;

  const boot = () => {
    if (typeof Game === 'undefined' || !Game.update || typeof V5 === 'undefined' || typeof CharArt === 'undefined' || typeof DIR_VEH_PACKS === 'undefined') return setTimeout(boot, 300);
    const w = (o, k, fn) => { const f = o[k]; o[k] = function (...a) { return fn.call(this, f, ...a); }; };
    w(Game, 'update', function (o, dt) { if (H_.on) return; return o.call(this, dt); });
    w(Game, 'render', function (o, ...a) { if (H_.on) return; return o.apply(this, a); });
    w(V5, 'update', function (o, dt) { o.call(this, dt); if (Mision.cd > 0) Mision.cd -= dt; });
    w(V5, 'context', function (o) {
      const r = o.call(this); if (r) return r;
      const P = Game.player; if (!Mision.req()) return null;
      const s = Mision.where(), q = P.inVehicle || P; if (Math.hypot(q.x - s.x, q.y - s.y) > 64) return null;
      if (Mision.cd > 0) return { type: 'v5', icon: '⏳', label: 'GOLPE\nEXPRÉS', border: '#78716c', bg: 'rgba(30,20,10,0.9)', run: () => showToast(`🚨 Hay jaleo en la Caja. Vuelve en ${Math.ceil(Mision.cd)} s`) };
      return { type: 'v5', icon: '🚗', label: 'GOLPE\nEXPRÉS', border: '#38bdf8', bg: 'rgba(12,40,60,0.92)', run: () => Mision.offer() };
    });
    w(V5, 'renderWorld', function (o, ctx) {
      o.call(this, ctx); if (!Mision.req()) return;
      const s = Mision.where(), G = Game, pu = 0.5 + 0.5 * Math.sin(G.tick * 4);
      ctx.save(); ctx.strokeStyle = Mision.cd > 0 ? '#78716c' : '#38bdf8'; ctx.globalAlpha = 0.5 + 0.4 * pu; ctx.lineWidth = 3; ctx.setLineDash([7, 5]); ctx.lineDashOffset = -G.tick * 16; ctx.beginPath(); ctx.arc(s.x, s.y, 30 + pu * 4, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
      ctx.font = 'bold 11px "Share Tech Mono", monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#000'; ctx.fillText('GOLPE EXPRÉS', s.x + 1, s.y - 37); ctx.fillStyle = '#38bdf8'; ctx.fillText('GOLPE EXPRÉS', s.x, s.y - 38);
      ctx.font = '18px sans-serif'; ctx.fillText('🚗', s.x, s.y - 52 + Math.sin(G.tick * 3) * 3); ctx.restore();
    });
    w(Game, 'saveExtra', function (o) { const r = o.call(this) || {}; r.huida = { b: Mision.best, n: Mision.n }; return r; });
    w(Game, 'loadExtra', function (o, e) { o.call(this, e); const h = (e && e.huida) || {}; Mision.best = h.b || 0; Mision.n = h.n || 0; });
    w(Game, 'init', function (o, ...a) { Mision.best = 0; Mision.n = 0; Mision.cd = 0; Mision.spot = null; return o.apply(this, a); });
  };
  boot();
})();
