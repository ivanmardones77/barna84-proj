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
  const BIG = { avia: 1, lechera: 1, bus: 1 };      // vehículos grandes: dan estela (rebufo)
  // etapas del recorrido (en unidades de distancia; meta = GOAL): cambian la luz y traen cosas nuevas
  const STAGES = [
    { d: 0, n: 'EL BESÒS · DE DÍA', dark: 0, dusk: 0 },
    { d: 600, n: 'LA RONDA LITORAL · ATARDECER', dark: 0.08, dusk: 1 },
    { d: 1250, n: 'TÚNEL DE VALLVIDRERA', dark: 0.5, dusk: 0 },
    { d: 1800, n: 'LA DIAGONAL · NOCHE', dark: 0.42, dusk: 0 }
  ];
  const TUN0 = 1250, TUN1 = 1800;
  const stageAt = (d) => { let k = 0; for (let i = 0; i < STAGES.length; i++) if (d >= STAGES[i].d) k = i; return k; };
  const glowCv = (r, g_, b) => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${r},${g_},${b},1)`); gr.addColorStop(0.35, `rgba(${r},${g_},${b},0.45)`); gr.addColorStop(1, `rgba(${r},${g_},${b},0)`); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return c; };
  let GL = null;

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
      this.haz = []; this.skids = []; this.warns = []; this.lines = []; this.patGap = 420; this.stage = 0; this.dark = 0; this.dusk = 0; this.zoom = 1;
      this.slip = 0; this.slipOn = false; this.slipT = 0; this.nm = 0; this.pinched = 0; this.spin = 0; this.spinDir = 1; this.freeze = 0; this.skT = 0; this.lineT = 0; this.vtxt = 0;
      if (!GL) GL = { warm: glowCv(255, 230, 170), red: glowCv(255, 60, 50), blue: glowCv(90, 150, 255), cyan: glowCv(90, 200, 255) };
      this.say('¡PISA A FONDO!', '#4ade80', 1.4);
    },
    finish(win) {
      if (!this.on) return; this.on = false; this.el.style.display = 'none';
      try { AudioEngine.updateSiren && AudioEngine.updateSiren(false); } catch (e) { }
      try { if (this.cfg.onEnd) this.cfg.onEnd(win, { loot: win ? (this.loot || 0) : 0, style: this.style || 0, dist: Math.round(this.dist || 0), hp: Math.round(this.hp || 0), nm: this.nm || 0, pinched: this.pinched || 0, slip: Math.round(this.slipT || 0) }); } catch (e) { console.error(e); }
      try { Game.updateHud(); } catch (e) { }
    },

    // ---------- DOM ----------
    build() {
      if (this.el) return;
      const st = document.createElement('style');
      st.textContent = `#huida{position:fixed;inset:0;z-index:100000;background:#050407;display:none;align-items:center;justify-content:center;touch-action:none;user-select:none;-webkit-user-select:none;font-family:"Chakra Petch",sans-serif}
#huida canvas{display:block;position:relative;background:#000;touch-action:none}
#huida .amb{position:absolute;inset:0;width:100%!important;height:100%!important;opacity:.45;image-rendering:auto}
#huida .hx{position:absolute;top:8px;right:8px;z-index:2;border:1px solid #78716c;background:rgba(0,0,0,.6);color:#d6d3d1;border-radius:8px;padding:5px 9px;font:12px "Share Tech Mono",monospace}
#huida .hb{position:absolute;bottom:18px;width:76px;height:76px;border-radius:50%;background:rgba(24,21,19,.86);border:3px solid #c28b44;color:#fff4de;font:700 11px/1.1 "Chakra Petch",sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;box-shadow:0 4px 10px rgba(0,0,0,.75);z-index:2}
#huida .hb.on{transform:scale(.92);filter:brightness(1.35)}
#huida .hb.n{right:16px;border-color:#38bdf8} #huida .hb.c{right:102px;border-color:#f87171;width:66px;height:66px;bottom:24px}
#huida .hk{position:absolute;bottom:4px;left:0;right:0;color:#a8a29e;font:11px "Share Tech Mono",monospace;text-align:center;pointer-events:none}`;
      document.head.appendChild(st);
      const el = document.createElement('div'); el.id = 'huida';
      el.innerHTML = `<canvas class="amb" width="48" height="27"></canvas><canvas class="jg"></canvas><button class="hx">🏳 RENDIRSE</button><div class="hb c" data-k="pins">📌<br>CHINCHE</div><div class="hb n" data-k="nitro">⚡<br>NITRO</div><div class="hk">← → o A/D volante · W/espacio nitro · S chinchetas · en la caja: espacio o toca</div>`;
      document.body.appendChild(el); this.el = el; this.cv = el.querySelector('.jg'); this.amb = el.querySelector('.amb').getContext('2d'); this.g = this.cv.getContext('2d');
      el.querySelector('.hx').addEventListener('click', e => dosToques(e.currentTarget, () => { this.finish(false); }));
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
      const ap = this.ph === 'caja' && vw > vh, LW = this.lw = ap ? 640 : W, LH = this.lh = ap ? 360 : H; let h = vh - (touch ? 0 : 24), w = h * LW / LH; if (w > vw) { w = vw; h = w * LH / LW; }
      const dpr = Math.min(2.5, window.devicePixelRatio || 1), R = w * dpr / LW;
      this.cv.style.width = w + 'px'; this.cv.style.height = h + 'px'; this.cv.width = Math.round(LW * R); this.cv.height = Math.round(LH * R); this.R = R;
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
      // los lados de la pantalla se llenan con el propio juego muy ampliado (48x27 px), en vez de bandas negras
      if ((this.ambN = (this.ambN || 0) + 1) % 3 === 0 && this.ph !== 'caja') { this.amb.imageSmoothingQuality = 'high'; this.amb.drawImage(this.cv, 0, this.cv.height * 0.12, this.cv.width, this.cv.height * 0.6, 0, 0, 48, 27); }
      ['left', 'right', 'nitro', 'pins', 'tap'].forEach(k => this.prev[k] = this.inp(k));
      requestAnimationFrame(tt => this.loop(tt));
    },
    update(dt) {
      this.t += dt; if (this.txt) { this.txt.t += dt; if (this.txt.t > this.txt.ttl) this.txt = null; }
      this.fx = this.fx.filter(f => { f.t += dt; if (f.k === 'sp') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 260 * dt; } return f.t < f.ttl; });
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
      if (this.freeze > 0) { this.freeze -= dt; return; }       // parón al chocar: da peso al golpe
      if (this.comboT > 0) { this.comboT -= dt; if (this.comboT <= 0) this.combo = 0; }
      if (this.inv > 0) this.inv -= dt; if (this.shake > 0) this.shake -= dt;
      const stg = stageAt(this.dist);
      if (stg !== this.stage) { this.stage = stg; this.say(STAGES[stg].n, '#fde68a', 2.2); sfx(520, 'triangle', 0.25, 0.05, 780); }
      { const S = STAGES[this.stage], k = Math.min(1, dt * 1.4); this.dark += (S.dark - this.dark) * k; this.dusk += (S.dusk - this.dusk) * k; }
      // dificultad: más velocidad y más calentón con la distancia
      const base = 250 + Math.min(230, this.dist * 0.075) + (this.slipOn ? 40 : 0), steer = 210 + this.volante * 14;
      if (this.pressed('nitro') && this.nitro >= 25 && this.boost <= 0) { this.nitro -= 25; this.boost = 2.2; sfx(90, 'sawtooth', 0.5, 0.07, 260); this.say('¡NITRO!', '#38bdf8', 0.6); }
      if (this.boost > 0) this.boost -= dt;
      const tv = base * (this.boost > 0 ? 1.55 : 1); this.v += (tv - this.v) * Math.min(1, dt * (this.slipOn ? 1.2 : 2.5));
      this.dist += this.v * dt * 0.1; this.roadY = (this.roadY + this.v * dt) % 80; this.zoom += ((this.boost > 0 ? 1.07 : (this.slipOn ? 1.03 : 1)) - this.zoom) * Math.min(1, dt * 5);
      this.heat = Math.max(this.heat, 1 + Math.min(4, (this.dist / 700) | 0));
      // volante
      let ax = 0; if (this.inp('left')) ax -= 1; if (this.inp('right')) ax += 1;
      if (this.spin > 0) { this.spin -= dt; this.vx += (this.spinDir * steer * 0.75 - this.vx) * Math.min(1, dt * 4); }
      else if (this.target != null) { const d = this.target - this.px; this.vx = clamp(d * 9, -steer * 1.4, steer * 1.4); }
      else this.vx += ((ax * steer) - this.vx) * Math.min(1, dt * 9);
      this.px = clamp(this.px + this.vx * dt, ROAD_L + 14, ROAD_R - 14); this.tilt = this.vx / steer * (this.spin > 0 ? 0.5 : 0.18);
      this.skT -= dt; if (this.skT <= 0 && (Math.abs(this.vx) > steer * 0.62 || this.spin > 0)) { this.skT = 0.035; this.skids.push({ x: this.px - 9, y: PY + 24 }, { x: this.px + 9, y: PY + 24 }); if (this.skids.length > 140) this.skids.splice(0, 2); }
      for (const m of this.skids) m.y += this.v * dt;
      this.skids = this.skids.filter(m => m.y < H + 10);
      this.lineT -= dt; if ((this.v > 340 || this.boost > 0) && this.lineT <= 0 && this.lines.length < 26) { this.lineT = 0.03; this.lines.push({ x: rnd(ROAD_L + 4, ROAD_R - 4), y: -30, l: rnd(30, 90), a: rnd(0.1, 0.26) }); }
      for (const l of this.lines) l.y += this.v * dt * 1.7;
      this.lines = this.lines.filter(l => l.y < H + 100);
      if (this.pressed('pins')) { if (this.pins > 0) { this.pins--; this.drops.push({ x: this.px, y: PY + 40, t: 0 }); sfx(1800, 'square', 0.05, 0.03, 1200); this.say('📌 CHINCHETAS', '#fca5a5', 0.6); } else this.say('SIN CHINCHETAS', '#a8a29e', 0.5); }
      // aparecer cosas
      this.patGap -= this.v * dt; if (this.patGap <= 0 && this.dist < GOAL - 160) this.spawnPattern();
      for (const w of this.warns) { w.t -= dt; if (w.t <= 0 && !w.done) { w.done = true; this.cars.push({ x: w.x, y: -90, sp: -250, key: pick(CIVIL), w: 28, h: 50, ww: true, rot: Math.PI }); } }
      this.warns = this.warns.filter(w => !w.done);
      this.spawnI -= dt; if (this.spawnI <= 0) { this.spawnI = rnd(1.0, 2.0); this.spawnItem(); }
      this.copT -= dt; if (this.copT <= 0) { this.copT = rnd(6, 10) / Math.sqrt(this.heat); if (this.cops.length < Math.min(3, this.heat)) this.cops.push({ x: laneX(pick([0, 1, 2, 3])), y: H + 60, vy: -rnd(40, 90), key: pick(['zeta', 'seat131p']), hp: 2, spin: 0, ram: 0, type: (this.heat >= 2 && Math.random() < 0.45) ? 'ram' : 'pat', st: 'tail', rt: rnd(3, 5) }); }
      if (this.dist > this.blockAt && this.dist < GOAL - 250) { this.blockAt += rnd(650, 900); this.spawnBlock(); }
      const rel = this.v;
      // tráfico
      for (const c of this.cars) {
        c.y += (rel - c.sp) * dt;
        if (c.block) continue;
        const dx = Math.abs(c.x - this.px), dy = Math.abs(c.y - PY);
        if (dx < (c.w + 26) / 2 && dy < (c.h + 46) / 2) this.crash(c, c.ww ? 18 : 0);
        else if (!c.near && dy < 30 && dx < (c.w + 26) / 2 + 12) { c.near = true; this.combo++; this.comboT = 2; const s = 40 * Math.min(6, this.combo); this.style += s; this.pop(this.px, PY - 50, `¡POR LOS PELOS! +${s}`, '#fde68a'); sfx(1200, 'triangle', 0.06, 0.03); this.nm++; this.nitro = Math.min(100, this.nitro + 5); this.sparks(this.px + (c.x > this.px ? 13 : -13), PY - 4, 5, '#fde68a'); }
      }
      this.slipOn = this.cars.some(c => BIG[c.key] && !c.ww && !c.block && c.y < PY - 40 && c.y > PY - 190 && Math.abs(c.x - this.px) < 24);
      if (this.slipOn) { this.nitro = Math.min(100, this.nitro + 9 * dt); this.slipT += dt; if (!this._sl) this.pop(this.px, PY - 62, 'ESTELA ⚡', '#7dd3fc'); } this._sl = this.slipOn;
      // obstáculos en la calzada: aceite y conos
      for (const h of this.haz) {
        h.y += rel * dt; if (h.got) continue;
        const dx = Math.abs(h.x - this.px), dy = Math.abs(h.y - PY);
        if (h.k === 'oil' && dx < h.w / 2 + 6 && dy < h.h / 2 + 12 && this.spin <= 0) { h.got = true; this.spin = 0.85; this.spinDir = this.vx >= 0 ? 1 : -1; this.combo = 0; this.say('¡ACEITE!', '#fbbf24', 0.8); sfx(300, 'sine', 0.35, 0.05, 90); }
        else if (h.k === 'cone' && dx < 15 && dy < 18) { h.got = true; this.v *= 0.9; this.hit(3, '¡CONOS!'); this.sparks(h.x, h.y, 4, '#fb923c'); }
      }
      this.haz = this.haz.filter(h => h.y < H + 60 && !h.got);
      // controles de policía
      for (const c of this.cars) if (c.block) { const dx = Math.abs(c.x - this.px), dy = Math.abs(c.y - PY); if (dx < (c.w + 22) / 2 && dy < (c.h + 40) / 2) this.crash(c, 20); }
      // pasma
      for (const k of this.cops) {
        if (k.spin > 0) { k.spin -= dt; k.y += (rel + 120) * dt; k.x += k.sx * dt; continue; }
        if (k.type === 'ram') {
          k.rt -= dt;
          if (k.st === 'tail' && k.rt <= 0 && k.y > PY + 70 && k.y < PY + 300) { k.st = 'aim'; k.at = 1.0; k.lx = clamp(this.px, ROAD_L + 14, ROAD_R - 14); sfx(700, 'square', 0.1, 0.04, 700); }
          if (k.st === 'aim') { k.at -= dt; k.x += (k.lx - k.x) * Math.min(1, dt * 9); k.y += ((PY + 150) - k.y) * Math.min(1, dt * 3); if (k.at <= 0) { k.st = 'lunge'; sfx(120, 'sawtooth', 0.3, 0.06, 400); } continue; }
          if (k.st === 'lunge') {
            k.y -= (470 + this.heat * 15) * dt;
            if (this.inv <= 0 && Math.abs(k.x - this.px) < 28 && Math.abs(k.y - PY) < 46) { this.hit(14, '¡EMBESTIDA!'); this.freeze = 0.07; this.inv = 1; k.spin = 1.2; k.sx = rnd(-140, 140); this.sparks(k.x, k.y, 10, '#fca5a5'); }
            continue;
          }
        }
        const want = this.px + (k.y < PY - 40 ? 0 : 0), tx = clamp(want, ROAD_L + 14, ROAD_R - 14);
        const lat = (70 + this.heat * 12) * dt; k.x += clamp(tx - k.x, -lat, lat); if (k.ram > 0) k.ram -= dt;
        const close = k.y - PY;   // >0 detrás
        k.vy = close > 70 ? -(80 + this.heat * 20) - (this.boost > 0 ? -140 : 0) : (close > -60 ? -20 : 60);
        k.y += k.vy * dt + (this.boost > 0 ? 90 * dt : 0);
        if (k.ram <= 0 && Math.abs(k.x - this.px) < 26 && Math.abs(k.y - PY) < 48 && this.inv <= 0) { this.hit(6 + this.heat, '¡TE EMBISTEN!'); k.y += 90; k.ram = 2.6; this.inv = 0.9; }
        for (const d of this.drops) if (!d.used && Math.abs(d.x - k.x) < 26 && Math.abs(d.y - k.y) < 34) { d.used = true; k.spin = 1.4; this.pinched++; k.sx = rnd(-160, 160); this.style += 150; this.loot += 50; this.pop(k.x, k.y - 30, '¡PINCHAZO! +150', '#fca5a5'); sfx(700, 'sawtooth', 0.3, 0.05, 90); }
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
      this.cars = this.cars.filter(c => !c.dead && c.y < H + 120 && c.y > -200);
      this.cops = this.cops.filter(k => k.y < H + 160 && k.y > -160 && k.x > 0 && k.x < W);
      this.items = this.items.filter(i => i.y < H + 40 && !i.got);
      this.drops = this.drops.filter(d => d.y < H + 40 && !d.used);
      if (this.hp <= 0 && !this.endT) { this.won = false; this.endT = 2.2; this.say('¡TE HAN TRINCADO!', '#f87171', 2.2); sfx(80, 'sawtooth', 0.8, 0.08, 40); try { AudioEngine.updateSiren && AudioEngine.updateSiren(false); } catch (e) { } }
      if (this.dist >= GOAL && !this.endT) { this.won = true; this.endT = 2.4; this.loot += Math.round(this.style / 4 / 50) * 50; this.say('¡AL PISO FRANCO!', '#4ade80', 2.4); sfx(660, 'square', 0.4, 0.06, 990); try { AudioEngine.updateSiren && AudioEngine.updateSiren(false); } catch (e) { } }
    },
    sparks(x, y, n, col) { for (let i = 0; i < n; i++) this.fx.push({ k: 'sp', x, y, vx: rnd(-130, 130), vy: rnd(-160, -20), t: 0, ttl: rnd(0.25, 0.55), col: col || '#fde68a' }); },
    // oleadas con sentido (en vez de tráfico al azar): siempre dejan camino, y premian al que arriesga
    spawnPattern() {
      if (this.cars.some(c => !c.block && !c.ww && c.y < 70)) return;      // espera a que el tráfico anterior despeje la zona de aparición
      const s = this.stage, L = [0, 1, 2, 3];
      const freeL = (l, ahead) => !this.cars.some(c => Math.abs(c.x - laneX(l)) < 26 && c.y < ahead) && !this.haz.some(h => Math.abs(h.x - laneX(l)) < 26 && h.y < ahead);
      const add = (l, y, spd, key) => { key = key || pick(CIVIL); const big = !!BIG[key]; this.cars.push({ x: laneX(l) + rnd(-3, 3), y, sp: spd, key, w: big ? 32 : 28, h: big ? 62 : 50 }); };
      const coin = (l, y) => this.items.push({ x: laneX(l), y, k: 'saca' });
      const pats = ['single', 'single', 'wall', 'convoy', 'zig', 'coins'];
      if (s >= 1) pats.push('wall', 'oil', 'zig', 'cones');
      if (s >= 2) pats.push('wrong', 'oil', 'convoy');
      if (s >= 3) pats.push('wrong', 'wall', 'cones');
      const kind = pick(pats), sp = rnd(100, 150); let len = 140;
      const fl = L.filter(l => freeL(l, 160));
      if (kind === 'single') { const n = Math.random() < 0.4 ? 2 : 1; for (let i = 0; i < n && fl.length; i++) add(fl.splice((Math.random() * fl.length) | 0, 1)[0], -90 - i * 70, rnd(90, 170)); len = 120; }
      else if (kind === 'wall') { if (fl.length < 4) return this.patGap = 60; const gap = pick(L); L.forEach(l => { if (l !== gap) add(l, -90, sp); }); coin(gap, -90); coin(gap, -150); coin(gap, -210); len = 230; }
      else if (kind === 'convoy') { const l = pick(fl.length ? fl : L); add(l, -90, 105, pick(['avia', 'lechera', 'bus'])); add(l, -200, 105); add(l, -310, 105); const o = L.filter(q => q !== l && freeL(q, 160)); if (o.length) coin(pick(o), -120); len = 360; }
      else if (kind === 'zig') { let b = pick([0, 1, 2]); for (let r = 0; r < 3; r++) { if (r) b = clamp(b + pick([-1, 1]), 0, 2); const y = -90 - r * 190; if (freeL(b, 160) && freeL(b + 1, 160)) { add(b, y, sp); add(b + 1, y, sp); } } len = 470; }
      else if (kind === 'coins') { const l = pick(fl.length ? fl : L); for (let i = 0; i < 5; i++) coin(l, -40 - i * 55); len = 290; }
      else if (kind === 'cones') { const a = pick([0, 1, 2]); if (!freeL(a, 180) || !freeL(a + 1, 180)) return this.patGap = 60; for (let r = 0; r < 4; r++) for (const l of [a, a + 1]) for (const dx of [-14, 14]) this.haz.push({ k: 'cone', x: laneX(l) + dx, y: -90 - r * 38, w: 14, h: 14 }); len = 300; }
      else if (kind === 'oil') { const l = pick(fl.length ? fl : L); this.haz.push({ k: 'oil', x: laneX(l) + rnd(-8, 8), y: -70, w: 46, h: 62 }); if (Math.random() < 0.5) coin(l, -150); len = 170; }
      else if (kind === 'wrong') { const l = pick(fl.length ? fl : L); this.warns.push({ x: laneX(l), t: 1.35 }); len = 330; }
      this.patGap = len + rnd(140, 260) * (1 - Math.min(0.4, s * 0.12));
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
      this.hit(dmg || 10, c.block ? '¡CONTRA EL CONTROL!' : (c.ww ? '¡CONTRAMANO!' : '¡PIÑAZO!')); this.inv = 0.8; this.combo = 0; this.freeze = 0.07; this.sparks(this.px, PY - 24, 9, '#fb923c');
      if (c.ww) c.dead = true; else if (!c.block) { c.y -= 40; c.sp = Math.max(0, c.sp - 60); }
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
    tunRange() { if (this.dist > TUN1 + 40 || this.dist < TUN0 - 90) return null; return [PY - (TUN1 - this.dist) * 10, PY - (TUN0 - this.dist) * 10]; },
    // suelo: marcas de frenada, aceite, conos, avisos y el carril de la embestida
    drawGround(g) {
      if (this.dark > 0.04 && GL) { g.save(); g.globalCompositeOperation = 'lighter'; const n = this.dark; for (const [x, y, sz, al] of [[this.px - 9, PY - 100, 56, n * 1.1], [this.px + 9, PY - 100, 56, n * 1.1], [this.px, PY - 190, 210, n * 0.8]]) { g.globalAlpha = Math.min(1, al); g.drawImage(GL.warm, x - sz / 2, y - sz / 2, sz, sz); } g.restore(); g.globalAlpha = 1; }
      if (this.skids.length) { g.fillStyle = 'rgba(8,8,10,0.32)'; for (const m of this.skids) g.fillRect(m.x - 1.5, m.y, 3, 9); }
      for (const h of this.haz) {
        if (h.k === 'oil') {
          g.fillStyle = 'rgba(6,6,10,0.9)'; g.beginPath(); g.ellipse(h.x, h.y, h.w / 2, h.h / 2, 0, 0, 7); g.fill();
          g.fillStyle = 'rgba(120,80,200,0.22)'; g.beginPath(); g.ellipse(h.x - 6, h.y - 8, h.w / 3.2, h.h / 4, 0.4, 0, 7); g.fill();
          g.fillStyle = 'rgba(60,200,190,0.18)'; g.beginPath(); g.ellipse(h.x + 7, h.y + 9, h.w / 4, h.h / 5, -0.3, 0, 7); g.fill();
        } else {
          g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(h.x + 3, h.y + 7, 9, 4, 0, 0, 7); g.fill();
          g.fillStyle = '#ea580c'; g.beginPath(); g.moveTo(h.x, h.y - 11); g.lineTo(h.x - 7, h.y + 7); g.lineTo(h.x + 7, h.y + 7); g.closePath(); g.fill();
          g.fillStyle = '#fafafa'; g.fillRect(h.x - 4, h.y - 1, 8, 3); g.fillStyle = '#1c1917'; g.fillRect(h.x - 8, h.y + 6, 16, 3);
        }
      }
      for (const w of this.warns) { const b = ((performance.now() / 160) | 0) % 2; g.fillStyle = 'rgba(239,68,68,0.16)'; g.fillRect(w.x - LANE_W / 2, 0, LANE_W, H); g.fillStyle = b ? '#facc15' : '#ef4444'; g.beginPath(); g.moveTo(w.x, 66); g.lineTo(w.x - 17, 98); g.lineTo(w.x + 17, 98); g.closePath(); g.fill(); g.fillStyle = '#000'; g.font = 'bold 20px sans-serif'; g.textAlign = 'center'; g.fillText('!', w.x, 95); g.font = 'bold 13px "Chakra Petch",sans-serif'; g.fillStyle = '#fff'; g.fillText('CONTRAMANO', w.x, 114); }
      for (const k of this.cops) if (k.type === 'ram' && (k.st === 'aim' || k.st === 'lunge') && k.spin <= 0) { const b = ((performance.now() / 110) | 0) % 2; g.fillStyle = b ? 'rgba(239,68,68,0.3)' : 'rgba(239,68,68,0.15)'; g.fillRect(k.lx - LANE_W / 2 + 4, 60, LANE_W - 8, H); }
    },
    drawTint(g) {
      if (this.dusk > 0.01) { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, `rgba(255,120,40,${0.17 * this.dusk})`); gr.addColorStop(1, `rgba(110,40,100,${0.22 * this.dusk})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
      if (this.dark > 0.02) { const d = this.dark, gr = g.createRadialGradient(this.px, PY - 130, 24, this.px, PY - 130, 400); gr.addColorStop(0, `rgba(4,5,18,${d * 0.1})`); gr.addColorStop(0.5, `rgba(4,5,18,${d * 0.72})`); gr.addColorStop(1, `rgba(4,5,18,${Math.min(0.93, d * 1.35)})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    },
    drawLights(g) {
      if (!GL) return; const n = this.dark, gl = (im_, x, y, sz, a) => { g.globalAlpha = Math.min(1, a); g.drawImage(im_, x - sz / 2, y - sz / 2, sz, sz); };
      g.save(); g.globalCompositeOperation = 'lighter';
      if (n > 0.04) {
        for (const c of this.cars) { if (c.block) continue; if (c.ww) { gl(GL.warm, c.x - 8, c.y + 28, 52, 1); gl(GL.warm, c.x + 8, c.y + 28, 52, 1); } else { gl(GL.red, c.x - 8, c.y + 24, 24, n * 1.6); gl(GL.red, c.x + 8, c.y + 24, 24, n * 1.6); } }
        const T = this.tunRange(), off = (this.dist * 10) % 150;
        for (let y = -150 + off; y < H + 150; y += 150) {
          if (T && y > T[0] && y < T[1]) { g.globalAlpha = 0.1; g.fillStyle = '#cfe8ff'; g.fillRect(ROAD_L, y, ROAD_R - ROAD_L, 6); gl(GL.warm, 14, y, 60, 0.7); gl(GL.warm, W - 14, y, 60, 0.7); }
          else if (!T || y < T[0] - 20 || y > T[1] + 20) { gl(GL.warm, ROAD_L - 4, y, 110, n * 1.1); gl(GL.warm, ROAD_R + 4, y, 110, n * 1.1); }
        }
      }
      if (this.boost > 0) gl(GL.cyan, this.px, PY + 44, 90, 0.9);
      if (n > 0.04 || this.v < 215) { const a = this.v < 215 ? 0.95 : n; gl(GL.red, this.px - 9, PY + 25, 22, a); gl(GL.red, this.px + 9, PY + 25, 22, a); }
      const on = ((performance.now() / 180) | 0) % 2;
      for (const k of this.cops) { if (k.spin > 0) continue; gl(on ? GL.blue : GL.red, k.x + (on ? -7 : 7), k.y - 16, 64, 0.55 + n * 0.5); }
      g.restore(); g.globalAlpha = 1;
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
      { const T = this.tunRange(); if (T) {
        const y0 = Math.max(0, T[0]), y1 = Math.min(H, T[1]), h = y1 - y0;
        g.fillStyle = '#0c0c11'; g.fillRect(0, y0, ROAD_L - 18, h); g.fillRect(ROAD_R + 18, y0, W - ROAD_R - 18, h);
        g.fillStyle = '#26262e'; g.fillRect(ROAD_L - 24, y0, 6, h); g.fillRect(ROAD_R + 18, y0, 6, h);
        g.fillStyle = '#c2410c'; for (let y = y0 - ((this.dist * 10) % 90); y < y1; y += 90) { if (y + 10 > y0) { g.fillRect(8, y, 20, 8); g.fillRect(W - 28, y, 20, 8); } }
        g.fillStyle = '#facc15'; g.fillRect(ROAD_L - 18, y0, 3, h); g.fillRect(ROAD_R + 15, y0, 3, h);
        for (const e of [T[0], T[1]]) if (e > -20 && e < H + 20) { const gr = g.createLinearGradient(0, e - 16, 0, e + 16); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, 'rgba(5,5,10,0.95)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, e - 16, W, 32); }
      } }
      const ac = im('assets/env/tile_acera.webp');
      for (const x of [ROAD_L - 18, ROAD_R]) { if (ok(ac)) { for (let y = -64 + (this.roadY % 64); y < H; y += 64) g.drawImage(ac, x, y, 18, 64); } else { g.fillStyle = '#6b6560'; g.fillRect(x, 0, 18, H); } }
      g.fillStyle = '#2b2a2e'; g.fillRect(ROAD_L, 0, ROAD_R - ROAD_L, H);
      const as = im('assets/env/huida_asfalto.webp'), AW = ROAD_R - ROAD_L; if (ok(as)) for (let y = (this.dist * 10) % AW - AW; y < H; y += AW) g.drawImage(as, ROAD_L, y, AW, AW + 0.5);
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
      const sh = this.shake > 0 ? rnd(-3, 3) : 0, z = this.zoom || 1; g.save(); g.translate(sh, sh * 0.6); g.translate(W / 2, PY); g.scale(z, z); g.translate(-W / 2, -PY);
      this.drawRoad(g); this.drawGround(g);
      for (const d of this.drops) { g.fillStyle = '#d6d3d1'; for (let i = 0; i < 7; i++) g.fillRect(d.x - 16 + i * 5, d.y + ((i * 7) % 5) - 2, 2, 3); }
      for (const it of this.items) { const b = Math.sin(this.t * 6 + it.x) * 2; g.font = '22px sans-serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(it.x, it.y + 12, 11, 4, 0, 0, 7); g.fill(); g.fillText({ saca: '💰', llave: '🔧', nitro: '⚡', pins: '📌' }[it.k], it.x, it.y + 8 + b); }
      for (const c of this.cars) this.car(g, c.key, c.x, c.y, c.rot || 0, c.key === 'avia' || c.key === 'lechera' ? 1.12 : 1, c.block);
      for (const k of this.cops) this.car(g, k.key, k.x, k.y, k.spin > 0 ? this.t * 12 : 0, 1, true);
      // tú
      if (!(this.inv > 0 && ((this.inv * 20) | 0) % 2)) this.car(g, this.carKey, this.px, PY, this.tilt, 1.05, false);
      if (this.lines.length) { g.fillStyle = '#fff'; for (const l of this.lines) { g.globalAlpha = l.a; g.fillRect(l.x, l.y - l.l, 1.5, l.l); } g.globalAlpha = 1; }
      if (this.boost > 0) { g.fillStyle = 'rgba(56,189,248,0.6)'; for (let i = 0; i < 4; i++) g.fillRect(this.px - 8 + rnd(-3, 3), PY + 30 + i * 8, 5, 10 + rnd(0, 8)); g.fillRect(this.px + 4 + rnd(-3, 3), PY + 30, 5, 14); }
      if (this.hp < 40) { g.fillStyle = `rgba(80,80,80,${0.3 + Math.random() * 0.3})`; g.beginPath(); g.arc(this.px + rnd(-6, 6), PY - 30 + rnd(-4, 4), 7 + rnd(0, 5), 0, 7); g.fill(); }
      for (const f of this.fx) { const a = 1 - f.t / f.ttl; g.globalAlpha = a; if (f.k === 'sp') { g.fillStyle = f.col; g.fillRect(f.x, f.y, 2.5, 2.5); } else if (f.k === 'txt') { g.font = 'bold 16px "Chakra Petch",sans-serif'; g.textAlign = 'center'; g.fillStyle = '#000'; g.fillText(f.txt, f.x + 1, f.y - f.t * 40 + 1); g.fillStyle = f.col; g.fillText(f.txt, f.x, f.y - f.t * 40); } else { g.fillStyle = '#fbbf24'; g.beginPath(); g.arc(f.x, f.y, 10 + f.t * 60, 0, 7); g.fill(); } g.globalAlpha = 1; }
      // destello azul de las sirenas por detrás
      if (this.cops.some(k => k.spin <= 0)) { const on = ((performance.now() / 200) | 0) % 2; const gr = g.createLinearGradient(0, H, 0, H - 160); gr.addColorStop(0, on ? 'rgba(59,130,246,0.25)' : 'rgba(239,68,68,0.2)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, H - 160, W, 160); }
      this.drawTint(g); this.drawLights(g);
      g.restore();
      this.hud(g);
    },
    hud(g) {
      g.fillStyle = 'rgba(0,0,0,0.62)'; g.fillRect(0, 0, W, 54);
      g.font = 'bold 15px "Chakra Petch",sans-serif'; g.textAlign = 'left'; g.fillStyle = '#4ade80'; g.fillText(`💰 ${this.loot} PTA`, 8, 16);
      g.fillStyle = '#fde68a'; g.fillText(`ESTILO ${this.style}`, 8, 32); if (this.combo > 1) { g.fillStyle = '#fbbf24'; g.fillText(`×${this.combo}`, 104, 32); }
      g.textAlign = 'right'; g.fillStyle = '#e7e5e4'; g.fillText('★'.repeat(this.heat) + '☆'.repeat(Math.max(0, 5 - this.heat)), W - 8, 16);
      g.fillStyle = '#fca5a5'; g.fillText(`📌 ${this.pins}`, W - 8, 32);
      // barras: coche, nitro, distancia
      g.fillStyle = '#3f1d1d'; g.fillRect(150, 8, 100, 7); g.fillStyle = this.hp > 40 ? '#22c55e' : '#ef4444'; g.fillRect(150, 8, 100 * clamp(this.hp / 100, 0, 1), 7);
      g.fillStyle = '#0c2a3a'; g.fillRect(150, 19, 100, 5); g.fillStyle = '#38bdf8'; g.fillRect(150, 19, this.nitro, 5);
      g.font = '12px "Share Tech Mono",monospace'; g.textAlign = 'center'; g.fillStyle = '#a8a29e'; g.fillText('COCHE · NITRO', 200, 34);
      g.fillStyle = '#292524'; g.fillRect(8, 42, W - 16, 6); g.fillStyle = '#4ade80'; g.fillRect(8, 42, (W - 16) * clamp(this.dist / GOAL, 0, 1), 6);
      g.fillStyle = '#fff'; g.font = '13px sans-serif'; g.fillText('🏠', W - 12, 50); g.fillText('🚗', 8 + (W - 22) * clamp(this.dist / GOAL, 0, 1) + 6, 50);
      if (this.txt) { const t = this.txt, a = Math.min(1, (t.ttl - t.t) * 3); g.globalAlpha = a; g.textAlign = 'center'; g.font = 'bold 22px "Chakra Petch",sans-serif'; g.fillStyle = '#000'; g.fillText(t.txt, W / 2 + 2, 172); g.fillStyle = t.col; g.fillText(t.txt, W / 2, 170); g.globalAlpha = 1; }
    },
    // la caja se dibuja apaisada (640x360) o en vertical (360x640) según la pantalla
    drawCaja(g) {
      const c = this.caja, LW = this.lw, LH = this.lh, ap = LW > LH, cx = ap ? 420 : LW / 2, cy = ap ? 184 : 300, r = ap ? 92 : 104, D = r + 44, tx = ap ? 150 : LW / 2;
      const T = (s, x, y, px, col, f) => { g.font = `bold ${px}px ${f || '"Chakra Petch",sans-serif'}`; g.fillStyle = col; g.fillText(s, x, y); };
      g.textAlign = 'center';
      const bo = ap && im('assets/mg/mg_safe.webp');
      let gr = g.createLinearGradient(0, 0, 0, LH); gr.addColorStop(0, '#2a2320'); gr.addColorStop(0.72, '#17120f'); gr.addColorStop(0.72, '#0d0a09'); gr.addColorStop(1, '#050404'); g.fillStyle = gr; g.fillRect(0, 0, LW, LH);
      if (bo && ok(bo)) { g.drawImage(bo, 0, 0, 1280, 720, 0, 0, LW, LH); g.fillStyle = 'rgba(8,6,6,.62)'; g.fillRect(0, 60, 296, 260); }   // cámara acorazada
      gr = g.createRadialGradient(cx, cy - 40, 20, cx, cy, D * 2.1); gr.addColorStop(0, 'rgba(255,214,140,.26)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, LW, LH);   // linterna
      // puerta de acero
      g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(cx - D + 7, cy - D + 9, D * 2, D * 2);
      gr = g.createLinearGradient(cx - D, cy - D, cx + D, cy + D); gr.addColorStop(0, '#8b8781'); gr.addColorStop(0.45, '#57534e'); gr.addColorStop(1, '#33302c'); g.fillStyle = gr; g.fillRect(cx - D, cy - D, D * 2, D * 2);
      g.lineWidth = 2; g.strokeStyle = '#1c1917'; g.strokeRect(cx - D, cy - D, D * 2, D * 2); g.strokeStyle = 'rgba(255,255,255,.16)'; g.strokeRect(cx - D + 9, cy - D + 9, D * 2 - 18, D * 2 - 18);
      for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = cx + i * (D - 20), y = cy + j * (D - 20); g.fillStyle = '#1c1917'; g.beginPath(); g.arc(x + 1, y + 1.5, 6, 0, 7); g.fill(); g.fillStyle = '#a8a29e'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
      for (const j of [-0.55, 0.55]) { g.fillStyle = '#292524'; g.fillRect(cx - D - 9, cy + j * D - 17, 14, 34); g.fillStyle = '#78716c'; g.fillRect(cx - D - 9, cy + j * D - 17, 4, 34); }
      // dial
      g.fillStyle = '#1c1917'; g.beginPath(); g.arc(cx, cy, r + 12, 0, 7); g.fill(); g.strokeStyle = '#a8a29e'; g.lineWidth = 3; g.stroke();
      gr = g.createRadialGradient(cx - r * 0.3, cy - r * 0.4, 4, cx, cy, r); gr.addColorStop(0, '#34302c'); gr.addColorStop(1, '#0c0a09'); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
      g.strokeStyle = 'rgba(74,222,128,.25)'; g.lineWidth = 24; g.beginPath(); g.arc(cx, cy, r - 14, c.zone - c.zw / 2, c.zone + c.zw / 2); g.stroke(); g.strokeStyle = '#4ade80'; g.lineWidth = 13; g.beginPath(); g.arc(cx, cy, r - 14, c.zone - c.zw / 2, c.zone + c.zw / 2); g.stroke();
      for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, L = i % 5 ? 7 : 14; g.strokeStyle = i % 5 ? '#78716c' : '#e7e5e4'; g.lineWidth = i % 5 ? 1 : 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * (r - 3), cy + Math.sin(a) * (r - 3)); g.lineTo(cx + Math.cos(a) * (r - 3 - L), cy + Math.sin(a) * (r - 3 - L)); g.stroke(); }
      g.save(); g.translate(cx, cy); g.rotate(c.ang); g.fillStyle = '#fbbf24'; g.shadowColor = '#fbbf24'; g.shadowBlur = 8; g.beginPath(); g.moveTo(r - 6, 0); g.lineTo(16, -5); g.lineTo(16, 5); g.closePath(); g.fill(); g.restore();
      gr = g.createRadialGradient(cx - 7, cy - 8, 2, cx, cy, 26); gr.addColorStop(0, '#d6d3d1'); gr.addColorStop(1, '#57534e'); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, 24, 0, 7); g.fill(); g.strokeStyle = '#292524'; g.lineWidth = 2; g.stroke();
      g.fillStyle = '#292524'; for (let i = 0; i < 3; i++) { const a = c.ang + i * 2.094; g.beginPath(); g.arc(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14, 3.5, 0, 7); g.fill(); }
      // panel: título, cierres y alarma
      const y0 = ap ? 96 : 66, mal = c.alarm < 5, by = ap ? 196 : cy + D + 34;
      T('LA CAJA FUERTE', tx, y0, ap ? 27 : 26, '#fbbf24'); T('Toca cuando la aguja', tx, y0 + 25, 15, '#d6d3d1'); T('pase por lo verde', tx, y0 + 43, 15, '#d6d3d1');
      for (let i = 0; i < 3; i++) { const x = tx - 46 + i * 46, ok = i < c.hits; g.fillStyle = ok ? '#14532d' : '#1c1917'; g.strokeStyle = ok ? '#4ade80' : '#78716c'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, by, 16, 0, 7); g.fill(); g.stroke(); T(ok ? '✓' : i + 1, x, by + 6, 17, ok ? '#4ade80' : '#a8a29e'); }
      T('ALARMA', tx, by + 48, 13, '#a8a29e'); T(Math.max(0, c.alarm).toFixed(1), tx, by + 78, 32, mal ? '#f87171' : '#fde68a', '"Share Tech Mono",monospace');
      g.fillStyle = '#292524'; g.fillRect(tx - 80, by + 90, 160, 6); g.fillStyle = mal ? '#ef4444' : '#fbbf24'; g.fillRect(tx - 80, by + 90, 160 * clamp(c.alarm / 14, 0, 1), 6);
      if (c.flash > 0 || (mal && ((performance.now() / 300) | 0) % 2)) { g.fillStyle = 'rgba(239,68,68,.2)'; g.fillRect(0, 0, LW, LH); }
      if (this.txt) { const t = this.txt; g.globalAlpha = Math.min(1, Math.max(0, (t.ttl - t.t) * 3)); g.lineWidth = 5; g.strokeStyle = '#000'; g.font = 'bold 24px "Chakra Petch",sans-serif'; const mx = LW / 2, my = ap ? 34 : cy - D - 18; g.strokeText(t.txt, mx, my); g.fillStyle = t.col; g.fillText(t.txt, mx, my); g.globalAlpha = 1; }
    }
  };
  window.Huida = H_;

  // ---------- la misión en el mapa: la sucursal de la Caja (puerta lateral) ----------
  const Mision = {
    best: 0, n: 0, cd: 0, spot: null,
    req() { return true; },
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
          openModal('🏠 ¡EN EL PISO FRANCO!', `<p style="margin:0 0 8px;font-size:18px">${med}${rec ? ' · <b style="color:#fbbf24">¡NUEVO RÉCORD!</b>' : ''}</p><p style="margin:0;font-size:13px;color:#a8a29e">+${info.loot} PTA · estilo ${info.style} · coche al ${info.hp}%<br>${info.nm} rozones · ${info.pinched} patrullas pinchadas${info.slip ? ' · ' + info.slip + ' s de estela' : ''}<br>🏆 Récord: ${this.best} PTA</p>`,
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
