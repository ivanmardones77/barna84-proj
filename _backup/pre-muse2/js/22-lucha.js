/* ===== LUCHA 1 CONTRA 1 (estilo recreativa de los 90, versión quinqui) =====
   Pantalla lateral propia (640x360 lógicos), dos asaltos ganados, 45 s por asalto.
   Controles: joystick (izq./der. moverse, arriba saltar, abajo agacharse) · PUÑO · PATADA · GUARDIA · PODER
   Teclado: A/D o flechas, W salto, S agacharse, J puño, K patada, L guardia, I poder (U también).
   Poderes (gastan MALA LECHE, la barra de abajo):
     PODER solo ........ LITRONAZO (lanza una litrona; también ↓ ↘ → + PUÑO)
     → + PODER ......... CABEZAZO DEL BESÒS (embestida)
     ▲ + PODER ......... GANCHO DE LA MINA (gancho que sube, bueno contra saltos)
     ▼ + PODER (100%) .. RUMBA DE HOSTIAS (ráfaga final)
   Los jefes tienen golpes propios: PORRAZO (Vargas), CADENAZO (rival), ABRAZO DEL OSO (El Mudo).
   Arte: usa los sprites de perfil que ya hay (fila Este del atlas de 8 direcciones) y añade brazos/piernas
   dibujados. Si existe assets/lucha/<id>_side.webp se usa en su lugar (ver ART_SPEC en docs).
   API: Lucha.start({ rival, venue, onEnd(win, info) })  ·  Lucha.defFromPed(ped)  ·  Lucha.on */
(function () {
  'use strict';
  const LW = 640, LH = 360, GY = 318, BODY = 148;
  const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = (a) => a[(Math.random() * a.length) | 0];
  const sfx = (f, t, d, v, s) => { try { AudioEngine.playOneShot(f, t, d, v, s); } catch (e) { } };

  // ---------- golpes ----------
  // s = arranque, a = activo, r = recuperación (segundos). range en px lógicos.
  const ATK = {
    punch: { s: 0.06, a: 0.08, r: 0.14, range: 58, dmg: 6, kb: 70, stun: 0.24, arm: 1 },
    kick: { s: 0.12, a: 0.1, r: 0.24, range: 74, dmg: 9, kb: 120, stun: 0.3, leg: 1 },
    lowkick: { s: 0.1, a: 0.1, r: 0.3, range: 72, dmg: 7, kb: 80, stun: 0.3, leg: 1, low: 1, kd: 1 },
    airkick: { s: 0.05, a: 0.22, r: 0.05, range: 62, dmg: 10, kb: 110, stun: 0.3, leg: 1, air: 1 },
    litronazo: { s: 0.22, a: 0.05, r: 0.3, cost: 30, proj: 1, name: 'LITRONAZO', arm: 1 },
    cabezazo: { s: 0.1, a: 0.34, r: 0.3, cost: 35, range: 46, dmg: 14, kb: 220, stun: 0.4, kd: 1, dash: 430, name: 'CABEZAZO DEL BESÒS' },
    gancho: { s: 0.04, a: 0.28, r: 0.32, cost: 40, range: 60, dmg: 16, kb: 120, stun: 0.4, kd: 1, up: 1, inv: 0.18, name: 'GANCHO DE LA MINA', arm: 1 },
    rumba: { s: 0.15, a: 1.2, r: 0.4, cost: 100, range: 70, dmg: 4, kb: 30, stun: 0.3, multi: 0.12, name: 'RUMBA DE HOSTIAS', arm: 1 },
    porrazo: { s: 0.22, a: 0.12, r: 0.3, cost: 25, range: 104, dmg: 13, kb: 140, stun: 0.35, stick: '#1c1917', name: 'PORRAZO' },
    cadenazo: { s: 0.2, a: 0.14, r: 0.32, cost: 25, range: 112, dmg: 12, kb: 120, stun: 0.35, low: 1, chain: 1, name: 'CADENAZO' },
    llave: { s: 0.2, a: 0.12, r: 0.3, cost: 25, range: 96, dmg: 12, kb: 130, stun: 0.35, name: 'LLAVAZO' },
    bolsazo: { s: 0.2, a: 0.14, r: 0.3, cost: 25, range: 92, dmg: 11, kb: 150, stun: 0.4, name: 'BOLSAZO' },
    abrazo: { s: 0.16, a: 0.14, r: 0.4, cost: 35, range: 54, dmg: 18, kb: 160, stun: 0.5, kd: 1, unblock: 1, name: 'ABRAZO DEL OSO', arm: 1 }
  };
  const LVL = {
    facil: { react: 0.5, aggr: 0.8, blk: 0.12, spec: 0.05, hp: 0.8, dmg: 0.8 },
    normal: { react: 0.32, aggr: 1.3, blk: 0.3, spec: 0.14, hp: 1, dmg: 1 },
    duro: { react: 0.22, aggr: 1.9, blk: 0.5, spec: 0.28, hp: 1.3, dmg: 1.15 },
    jefe: { react: 0.15, aggr: 2.4, blk: 0.65, spec: 0.42, hp: 1.7, dmg: 1.3 }
  };
  const COL = { angel: ['#4a3020', '#4b5d7a'], merche: ['#7f1d1d', '#1f2937'], toni: ['#1e3a5f', '#4b5d7a'], paco: ['#3f3f46', '#57534e'], vargas: ['#7c5a2e', '#c8b48a'], rival: ['#7f1d1d', '#3b5b8c'], rubio: ['#a16207', '#4b5d7a'], mudo: ['#292524', '#44403c'], soplon: ['#78716c', '#57534e'] };

  // ---------- arte ----------
  const Art = {
    side: {},
    // altura del cuerpo dentro de la celda (px) para igualar tamaños; pruebas = pack 24C (rigs de prueba), solo con #luchapruebas
    SIDE_H: { angel: 138, merche: 134, toni: 128, paco: 128, vargas: 125, rival: 127, bar_rival: 128, bar_mujer: 125, mudo: 108 },
    TEST: {}, N9: { mudo: 5 },
    pruebas: (() => { try { if (/luchapruebas/.test(location.hash)) localStorage.setItem('b84_lucha_pruebas', '1'); if (/luchanormal/.test(location.hash)) localStorage.removeItem('b84_lucha_pruebas'); return localStorage.getItem('b84_lucha_pruebas') === '1'; } catch (e) { return /luchapruebas/.test(location.hash); } })(),
    // peatones/clientes del bar -> hoja de lucha genérica (si existe assets/lucha/<id>_side.webp)
    NPC_SIDE: { 0: 'bar_mujer', 1: 'bar_obrero', 2: 'bar_mujer', 3: 'bar_borracho', 8: 'bar_rival', 9: 'bar_rival', 10: 'bar_rival', 11: 'bar_rival', 12: 'bar_obrero', 13: 'bar_mujer', 14: 'bar_borracho', 15: 'bar_macarra' },
    OWN_BOTTLE: { toni: 1, paco: 1, merche: 1, bar_borracho: 1, bar_macarra: 1, rubio: 1 }, ob: {}, WIDE9: { rival: 1, bar_obrero: 1, toni_banda: 1 }, w9: {},
    wide9(id) { if (!this.WIDE9[id]) return null; const im = this.w9[id] || (this.w9[id] = CharArt.load(`assets/lucha/${id}_side9.webp`)); return CharArt.ok(im) ? im : null; },   // fila de poder ancha (celdas 320x200, pie 160,190)
    ownBottle(id) { if (!this.OWN_BOTTLE[id]) return null; const im = this.ob[id] || (this.ob[id] = CharArt.load(`assets/lucha/${id}_botella.webp`)); return CharArt.ok(im) ? im : null; },
    hasSheet(row) { const id = this.NPC_SIDE[row]; return !!(id && this.sideImg(id)); },
    sideImg(id) {
      const src = this.TEST[id] && this.pruebas ? `assets/lucha/pruebas/${id}_side.webp` : `assets/lucha/${id}_side.webp`;
      let im = this.side[src]; if (im === undefined) { im = this.side[src] = new Image(); im.onerror = () => { this.side[src] = null; }; im.src = src; } return im && im.complete && im.naturalWidth ? im : null;
    },
    get(def) {
      if (def._art) return def._art;
      const C = CharArt, a = def.art || {}; let A = null;
      if (a.crew) { const s = C.atlas25(a.crew); A = { idle: s.idle, walk: s.walk, combat: s.combat, wc: 6, cw: 96, ch: 128, fx: 48, fy: 110, top: 16 }; }
      else if (a.story) { const k = a.story, se = C.SE23 && C.SE23[k]; const base = se ? `assets/character25d/${k}` : `assets/story25d/story_${k}`; A = { idle: C.load(`${base}_idle_8dir.webp`), walk: C.load(`${base}_walk_8dir.webp`), wc: 6, cw: 64, ch: 96, fx: 32, fy: 84, top: 10 }; }
      else { const row = a.npc != null ? a.npc : 8; let im = C.npc25[row]; if (!im) im = C.npc25[row] = C.load(`assets/npc25d/${C.NPC25[row]}_8dir.webp`); A = { idle: im, walk: im, idleCol: 0, wc: 4, walk0: 1, cw: 64, ch: 96, fx: 32, fy: 84, top: 10 }; }
      A.sc = BODY / (A.fy - A.top); A.sideId = a.npc != null ? Art.NPC_SIDE[a.npc] : null; A.id = a.crew || (a.story === 'toni' ? 'toni_banda' : a.story) || ('npc' + (a.npc != null ? a.npc : 8));
      const c = COL[A.id] || def.col || ['#44403c', '#3b4a63']; A.jacket = c[0]; A.pants = c[1];
      return (def._art = A);
    }
  };

  // ---------- luchador ----------
  const NPC_SPEC = { bar_obrero: ['llave'], bar_mujer: ['bolsazo'] };
  const mkF = (def, x, face, isP) => {
    if (def.art && def.art.npc != null && Art.NPC_SIDE[def.art.npc] && NPC_SPEC[Art.NPC_SIDE[def.art.npc]] && (def.specials || []).length) def.specials = NPC_SPEC[Art.NPC_SIDE[def.art.npc]];
    const L = LVL[def.lvl || 'normal'], hp = Math.round((def.hp || 100) * (isP ? 1 : L.hp));
    return { def, x, y: 0, vx: 0, vy: 0, face, hp, hpMax: hp, meter: isP ? 20 : 10, st: 'idle', t: 0, atk: null, stun: 0, down: 0, inv: 0, combo: 0, lastHit: -9, isP, L, ai: { t: 0, hold: 0, dir: 0, guard: 0, crouch: 0 }, wins: 0, ph: 0, guard: false, crouch: false };
  };

  const Lucha = {
    on: false, el: null, cv: null, g: null, R: 1, keys: {}, btn: {}, prev: {}, buf: [], fx: [], proj: [], txt: null, phase: 'intro', pt: 0, round: 1, timer: 45, stop: 0, shake: 0, slow: 1, cfg: null, stats: null,
    // ---------- definiciones ----------
    playerDef() {
      const G = Game, id = (typeof CharArt !== 'undefined' && CharArt.crewIdOf) ? CharArt.crewIdOf(G.player.charIdx) : 'angel', P = (typeof PROTAGONISTS !== 'undefined' && PROTAGONISTS[G.player.charIdx]) || {};
      const lvl = (G.player.level || 1); return { name: (P.name || 'TÚ').replace(/"/g, '').toUpperCase(), art: { crew: id }, hp: 100 + Math.min(40, (lvl - 1) * 6), specials: ['litronazo', 'cabezazo', 'gancho', 'rumba'], dmgMul: 1 + Math.min(0.3, (lvl - 1) * 0.04) };
    },
    defFromPed(p, extra) {
      const C = (typeof CharArt !== 'undefined') ? CharArt : null; let d;
      if (p.role === 'rival_lt' || p.bb === 'rival') d = { name: 'TENIENTE RIVAL', art: { story: 'rival' }, lvl: 'jefe', hp: 140, specials: ['cadenazo', 'litronazo'], boss: 1 };
      else if (p.hunter) d = { name: (p.hname || 'CAZARRECOMPENSAS').toUpperCase(), art: { story: 'cazador' }, lvl: 'jefe', hp: 150, specials: ['porrazo', 'cabezazo'], boss: 1 };
      else if (p.story === 'vargas') d = { name: 'INSPECTOR VARGAS', art: { story: 'vargas' }, lvl: 'jefe', hp: 160, specials: ['porrazo', 'cabezazo'], boss: 1 };
      else if (p.story === 'mudo') d = { name: 'EL MUDO', art: { story: 'mudo' }, lvl: 'jefe', hp: 180, specials: ['abrazo'], boss: 1 };
      else {
        const row = p._nr != null ? p._nr : (p.role === 'rival' ? 8 + ((Math.random() * 4) | 0) : 12 + ((Math.random() * 4) | 0));
        const sheet = !!Art.NPC_SIDE[row], lvl = p.role === 'rival' ? 'duro' : (p.role === 'quinqui' || sheet ? 'normal' : 'facil');
        const NOM = { bar_obrero: 'OBRERO CABREADO', bar_borracho: 'BORRACHO DEL BARRIO', bar_macarra: 'MACARRA DEL BARRIO', bar_mujer: 'VECINA CON MALA LECHE', bar_rival: 'MATÓN DE BELLVITGE' };
        d = { name: (p.name || (p.role === 'rival' ? 'MATÓN DE BELLVITGE' : p.role === 'quinqui' ? 'QUINQUI DEL BARRIO' : (sheet && NOM[Art.NPC_SIDE[row]]) || 'VECINO CABREADO')).toUpperCase(), art: { npc: row < 16 ? row : 13 }, lvl, hp: 90, specials: p.role === 'civil' && !sheet ? [] : ['litronazo'] };
        if (C && p.role && !(row < 16)) d.art = { npc: 13 };
      }
      return Object.assign(d, extra || {});
    },

    // ---------- arranque ----------
    start(cfg) {
      if (this.on) return false; this.cfg = cfg || {}; this.on = true; this.build();
      const pd = this.playerDef(); this.P = mkF(pd, 200, 1, true); this.E = mkF(this.cfg.rival || this.defFromPed({ role: 'quinqui' }), 440, -1, false);
      this.round = 1; this.stats = { hits: 0, maxCombo: 0, specials: 0, perfect: false }; this.newRound(true);
      this.venue = this.cfg.venue || 'calle'; this.bgC = null;
      Rot.enter(); this.el.style.display = 'flex'; this.fit(); this.last = performance.now(); this.keys = {}; this.btn = {}; this.prev = {};
      try { AudioEngine.updateSiren && AudioEngine.updateSiren(false); } catch (e) { }
      // no se empieza hasta tener las hojas de los dos: antes se veía un muñeco borroso los primeros instantes
      const t0 = performance.now(), ids = [this.P, this.E].map(f => { const A = Art.get(f.def); return A.sideId || A.id; });
      const go = t => { if (!this.on) return; const lista = ids.every(id => Art.sideImg(id) || Art.side[`assets/lucha/${id}_side.webp`] === null); if (!lista && t - t0 < 4000) return requestAnimationFrame(go); this.last = t; this.loop(t); };
      requestAnimationFrame(go); return true;
    },
    newRound(first) {
      const P = this.P, E = this.E;
      [P, E].forEach((f, i) => { Object.assign(f, { x: i ? 440 : 200, y: 0, vx: 0, vy: 0, face: i ? -1 : 1, hp: f.hpMax, st: 'idle', atk: null, stun: 0, down: 0, inv: 0, combo: 0 }); f.meter = Math.max(f.meter, f.isP ? 20 : 10); });
      this.proj = []; this.fx = []; this.timer = 45; this.phase = 'intro'; this.pt = 0; this.slow = 1;
      this.say(this.round === 3 ? 'ASALTO FINAL' : 'ASALTO ' + this.round, '#fbbf24', 1.2);
    },
    finish(win) {
      const cb = this.cfg.onEnd, info = { stats: this.stats, rounds: [this.P.wins, this.E.wins], boss: !!(this.cfg.rival && this.cfg.rival.boss) };
      this.on = false; if (this.el) this.el.style.display = 'none'; Rot.leave();
      try { if (cb) cb(win, info); } catch (e) { console.error(e); }
      try { Game.updateHud(); } catch (e) { }
    },
    quit() { if (!this.on) return; this.finish(false); },

    // ---------- DOM ----------
    build() {
      if (this.el) return;
      const st = document.createElement('style');
      st.textContent = `#lucha{position:fixed;inset:0;z-index:100000;background:#050407;display:none;flex-direction:column;align-items:center;justify-content:center;touch-action:none;user-select:none;-webkit-user-select:none;font-family:"Chakra Petch",sans-serif}
#lucha canvas{display:block;image-rendering:auto;background:#000}
#lucha .lpad{flex:none;margin-top:28px;width:100%;display:flex;justify-content:space-between;align-items:flex-end;padding:10px 14px;box-sizing:border-box;gap:10px}
#lucha .lzone{position:relative;width:46vw;max-width:260px;height:190px;touch-action:none}
#lucha .ljb{position:absolute;left:14px;bottom:14px;width:124px;height:124px;border-radius:50%;background:rgba(20,18,22,.55);border:2px solid rgba(255,183,3,.55);box-shadow:inset 0 0 14px rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center}
#lucha .ljk{width:50px;height:50px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ffd166,#b45309);border:2px solid #fff3db;box-shadow:0 4px 10px rgba(0,0,0,.75)}
#lucha .lact{display:flex;flex-direction:column;align-items:flex-end;gap:9px}
#lucha .lrow{display:flex;gap:9px;align-items:center}
#lucha .lb{width:66px;height:66px;border-radius:50%;background:rgba(24,21,19,.86);border:2px solid #c28b44;color:#fff4de;font:700 11px/1.08 "Chakra Petch",sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;box-shadow:0 4px 10px rgba(0,0,0,.75);transition:transform .06s}
#lucha .lb.big{width:84px;height:84px;font-size:12px;border-width:3px}
#lucha .lb.on{transform:scale(.92);filter:brightness(1.35)}
#lucha .lb.p{border-color:#f87171} #lucha .lb.g{border-color:#60a5fa}
#lucha .lx{position:absolute;top:8px;right:8px;z-index:2;border:1px solid #78716c;background:rgba(0,0,0,.6);color:#d6d3d1;border-radius:8px;padding:5px 9px;font:12px "Share Tech Mono",monospace}
#lucha .lk{color:#a8a29e;font:12px "Share Tech Mono",monospace;text-align:center;padding:8px}
#lucha.land .lpad{position:absolute;left:0;right:0;bottom:0;margin:0;pointer-events:none;opacity:.78}
#lucha.land .lpad .lb,#lucha.land .lpad .lzone{pointer-events:auto}
#lucha.desk .lpad{display:none}`;
      document.head.appendChild(st);
      const el = document.createElement('div'); el.id = 'lucha';
      el.innerHTML = `<canvas></canvas><button class="lx">🏳 RENDIRSE</button>
<div class="lpad"><div class="lzone"><div class="ljb"><div class="ljk"></div></div></div>
<div class="lact"><div class="lrow"><div class="lb g" data-k="guard">🛡<br>GUARDIA</div><div class="lb p" data-k="power">🍾<br>PODER</div></div><div class="lrow"><div class="lb" data-k="kick">🦶<br>PATADA</div><div class="lb big" data-k="punch">👊<br>PUÑO</div></div></div></div>
<div class="lk">A/D moverse · W saltar · S agacharse · J puño · K patada · L guardia · I poder (→ ▲ ▼ + poder)</div>`;
      document.body.appendChild(el); this.el = el; this.cv = el.querySelector('canvas'); this.g = this.cv.getContext('2d');
      el.querySelector('.lx').addEventListener('click', e => dosToques(e.currentTarget, () => { this.quit(); }));
      el.querySelectorAll('.lb').forEach(b => {
        const k = b.dataset.k, on = (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { } this.btn[k] = true; b.classList.add('on'); }, off = (e) => { this.btn[k] = false; b.classList.remove('on'); };
        b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
      });
      const zone = el.querySelector('.lzone'), base = el.querySelector('.ljb'), knob = el.querySelector('.ljk'); let jid = null;
      const jmove = (e) => { const r = base.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let dx = (e.clientX - cx) / (r.width / 2), dy = (e.clientY - cy) / (r.height / 2); const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; } knob.style.transform = `translate(${dx * 38}px,${dy * 38}px)`; this.btn.right = dx > 0.35; this.btn.left = dx < -0.35; this.btn.up = dy < -0.6; this.btn.down = dy > 0.55; };
      const jend = () => { jid = null; knob.style.transform = ''; this.btn.left = this.btn.right = this.btn.up = this.btn.down = false; };
      zone.addEventListener('pointerdown', e => { e.preventDefault(); jid = e.pointerId; try { zone.setPointerCapture(e.pointerId); } catch (x) { } jmove(e); });
      zone.addEventListener('pointermove', e => { if (jid === e.pointerId) jmove(e); });
      zone.addEventListener('pointerup', jend); zone.addEventListener('pointercancel', jend);
      const KM = { KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', KeyW: 'up', ArrowUp: 'up', Space: 'up', KeyS: 'down', ArrowDown: 'down', KeyJ: 'punch', KeyK: 'kick', KeyL: 'guard', KeyI: 'power', KeyU: 'power', Escape: 'esc' };
      const kd = (e) => { if (!this.on) return; const k = KM[e.code]; if (k) { this.keys[k] = true; e.preventDefault(); } e.stopImmediatePropagation(); };
      const ku = (e) => { if (!this.on) return; const k = KM[e.code]; if (k) this.keys[k] = false; e.stopImmediatePropagation(); };
      window.addEventListener('keydown', kd, true); window.addEventListener('keyup', ku, true);
      const refit = () => { if (this.on) this.fit(); }; window.addEventListener('resize', refit); window.addEventListener('orientationchange', () => setTimeout(refit, 250));
    },
    fit() {
      const vw = window.innerWidth, vh = window.innerHeight, touch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0, port = vh > vw * 1.05;
      this.el.classList.toggle('land', touch && !port); this.el.classList.toggle('desk', !touch);
      this.el.querySelector('.lk').style.display = touch ? 'none' : 'block';
      let w = Math.min(vw, (vh - (touch && port ? 230 : touch ? 0 : 40)) * LW / LH); w = Math.max(240, w);
      const h = w * LH / LW, dpr = Math.min(2.5, window.devicePixelRatio || 1), R = w * dpr / LW;
      this.cv.style.width = w + 'px'; this.cv.style.height = h + 'px'; this.cv.style.marginTop = '0px';
      this.cv.width = Math.round(LW * R); this.cv.height = Math.round(LH * R); this.R = R; this.bgC = null;
      const s = port ? Math.min(1.25, Math.max(0.85, vw / 390)) : Math.min(1, vh / 420);
      this.el.querySelectorAll('.lzone,.lact').forEach(gp => { gp.style.transform = `scale(${s.toFixed(2)})`; gp.style.transformOrigin = gp.classList.contains('lzone') ? 'left bottom' : 'right bottom'; });
    },
    inp(k) { return !!(this.keys[k] || this.btn[k]); },
    pressed(k) { return this.inp(k) && !this.prev[k]; },

    // ---------- bucle ----------
    loop(t) {
      if (!this.on) return;
      let dt = Math.min(0.05, (t - this.last) / 1000 || 0.016); this.last = t;
      if (Rot.wait()) { this.keys = {}; this.btn = {}; requestAnimationFrame(tt => this.loop(tt)); return; }
      if (this.stop > 0) { this.stop -= dt; dt = 0; }
      dt *= this.slow;
      this.update(dt); this.render();
      ['left', 'right', 'up', 'down', 'punch', 'kick', 'guard', 'power', 'esc'].forEach(k => this.prev[k] = this.inp(k));
      requestAnimationFrame(tt => this.loop(tt));
    },
    say(txt, col, ttl, small) { this.txt = { txt, col: col || '#fff', t: 0, ttl: ttl || 1.2, small }; },
    update(dt) {
      const P = this.P, E = this.E; this.pt += dt; if (this.txt) { this.txt.t += dt; if (this.txt.t > this.txt.ttl) this.txt = null; }
      this.fx = this.fx.filter(f => (f.t += dt) < f.ttl); this.shake = Math.max(0, this.shake - dt * 30);
      if (this.phase === 'intro') { if (this.pt > 1.3 && !this.said) { this.said = 1; this.say('¡A POR ÉL!', '#f87171', 0.8); } if (this.pt > 1.9) { this.phase = 'fight'; this.said = 0; } this.phys(P, dt); this.phys(E, dt); return; }
      if (this.phase === 'ko') { this.phys(P, dt); this.phys(E, dt); if (this.pt > 2.2) this.endRound(); return; }
      if (this.phase === 'end') { this.phys(P, dt); this.phys(E, dt); if (this.pt > 2.4) this.finish(this.P.wins > this.E.wins); return; }
      if (this.inp('esc') && !this.prev.esc) { this.quit(); return; }
      this.timer -= dt; if (this.timer <= 0) { this.timer = 0; this.ko(P.hp / P.hpMax >= E.hp / E.hpMax ? E : P, true); return; }
      this.control(P, dt); this.aiCtl(E, dt);
      this.fighter(P, E, dt); this.fighter(E, P, dt);
      // empuje mutuo
      const dx = E.x - P.x; if (Math.abs(dx) < 44 && Math.abs(P.y - E.y) < 90) { const push = (44 - Math.abs(dx)) / 2 * Math.sign(dx || 1); P.x -= push; E.x += push; }
      [P, E].forEach(f => f.x = clamp(f.x, 26, LW - 26));
      this.projTick(dt);
    },
    phys(f, dt) {
      f.t += dt; f.stun = Math.max(0, f.stun - dt); f.inv = Math.max(0, f.inv - dt);
      if (f.y < 0 || f.vy < 0) { f.vy += 1500 * dt; f.y += f.vy * dt; if (f.y >= 0) { f.y = 0; f.vy = 0; if (f.st === 'jump') f.st = 'idle'; if (f.atk && f.atk.k === 'airkick') f.atk = null; if (f.st === 'air') { f.st = 'down'; f.down = 0.7; this.dust(f.x); sfx(90, 'square', 0.12, 0.05, 50); } } }
      f.x += f.vx * dt; if (f.y === 0 && !(f.atk && ATK[f.atk.k].dash)) f.vx *= Math.pow(0.0005, dt);
      if (f.st === 'down') { f.down -= dt; if (f.down <= 0 && f.hp > 0) { f.st = 'idle'; f.inv = 0.4; } }
    },
    control(f, dt) {
      const busy = f.atk || f.stun > 0 || f.st === 'down' || f.st === 'air' || f.st === 'ko';
      const fw = f.face > 0 ? 'right' : 'left', bk = f.face > 0 ? 'left' : 'right';
      // memoria de direcciones para ↓↘→
      const d = (this.inp('down') ? 'd' : '') + (this.inp(fw) ? 'f' : this.inp(bk) ? 'b' : ''); if (d !== (this.buf.length ? this.buf[this.buf.length - 1].d : '')) this.buf.push({ d, t: this.pt }); this.buf = this.buf.filter(b => this.pt - b.t < 0.5);
      f.guard = this.inp('guard') || (this.inp(bk) && this.near(f)); f.crouch = this.inp('down') && f.y === 0;
      if (busy) return;
      const motion = () => { const s = this.buf.map(b => b.d).join(','); return /d.*df.*f$|d,f$|df,f$/.test(s); };
      if (this.pressed('power')) {
        if (this.inp('up')) return this.doAtk(f, 'gancho');
        if (this.inp('down') && f.meter >= 100) return this.doAtk(f, 'rumba');
        if (this.inp(fw)) return this.doAtk(f, 'cabezazo');
        return this.doAtk(f, 'litronazo');
      }
      if (this.pressed('punch')) { if (motion()) return this.doAtk(f, 'litronazo'); return this.doAtk(f, 'punch'); }
      if (this.pressed('kick')) return this.doAtk(f, f.y < 0 ? 'airkick' : f.crouch ? 'lowkick' : 'kick');
      if (f.y < 0) return;
      if (this.pressed('up')) { f.vy = -560; f.y = -1; f.st = 'jump'; f.vx = this.inp('right') ? 150 : this.inp('left') ? -150 : 0; sfx(260, 'triangle', 0.1, 0.03, 420); return; }
      let mv = 0; if (!f.guard || this.inp(fw)) { if (this.inp('right')) mv += 1; if (this.inp('left')) mv -= 1; }
      if (f.crouch || this.inp('guard')) mv = 0;
      f.vx = mv * (mv === f.face ? 150 : 115); f.st = mv ? 'walk' : (f.crouch ? 'crouch' : 'idle'); if (mv) f.ph += dt * 9;
    },
    near(f) { const o = f === this.P ? this.E : this.P; return (o.atk && Math.abs(o.x - f.x) < 150) || this.proj.some(p => p.o !== f && Math.abs(p.x - f.x) < 170); },
    aiCtl(f, dt) {
      const o = this.P, L = f.L, ai = f.ai, dx = o.x - f.x, d = Math.abs(dx), def = f.def;
      f.guard = ai.guard > 0; f.crouch = false; ai.guard -= dt; ai.hold -= dt;
      const busy = f.atk || f.stun > 0 || f.st === 'down' || f.st === 'air' || f.st === 'ko';
      if (busy) return;
      // reacciones rápidas: bloquear golpes y proyectiles, gancho contra saltos
      const threat = (o.atk && d < 130) || this.proj.some(p => p.o === o && Math.abs(p.x - f.x) < 150 && Math.sign(p.vx) === Math.sign(f.x - p.x));
      if (threat && ai.react !== this.pt) { ai.react = this.pt; if (Math.random() < L.blk * dt * 9) { ai.guard = rnd(0.3, 0.6); f.vx = 0; f.st = 'idle'; return; } }
      if (o.y < -50 && d < 120 && f.meter >= 40 && (def.specials || []).includes('gancho') && Math.random() < L.spec * dt * 8) return this.doAtk(f, 'gancho');
      ai.t -= dt;
      if (ai.t > 0) { if (ai.hold > 0) { f.vx = ai.dir * (ai.dir === f.face ? 135 : 105); f.st = ai.dir ? 'walk' : 'idle'; f.ph += dt * 8; } else { f.vx = 0; f.st = 'idle'; } return; }
      ai.t = L.react * rnd(0.6, 1.4);
      const sp = (def.specials || []).filter(k => f.meter >= (ATK[k].cost || 0) && k !== 'rumba');
      const r = Math.random();
      if (sp.length && r < L.spec) {
        const k = pick(sp), a = ATK[k];
        if (a.proj && d > 140) return this.doAtk(f, k);
        if (a.range && d < a.range + 10) return this.doAtk(f, k);
        if (a.dash && d < 220) return this.doAtk(f, k);
      }
      if (d > 90) { if (Math.random() < 0.08 * L.aggr) { f.vy = -540; f.y = -1; f.st = 'jump'; f.vx = 140 * Math.sign(dx); return; } ai.dir = Math.sign(dx); ai.hold = rnd(0.25, 0.6); return; }
      if (Math.random() < L.aggr * 0.45) return this.doAtk(f, Math.random() < 0.55 ? 'punch' : (Math.random() < 0.3 ? 'lowkick' : 'kick'));
      if (Math.random() < 0.3) { ai.dir = -Math.sign(dx); ai.hold = rnd(0.2, 0.4); return; }
      ai.guard = rnd(0.2, 0.4);
    },
    doAtk(f, k) {
      const a = ATK[k]; if (!a) return;
      if (a.cost && f.meter < a.cost) { if (f.isP) this.say('FALTA MALA LECHE', '#a8a29e', 0.6, 1); return; }
      if (a.cost) { f.meter -= a.cost; if (f.isP) this.stats.specials++; this.say(a.name, f.isP ? '#fde047' : '#fca5a5', 0.9, 1); this.flash(f, a); }
      f.atk = { k, t: 0, hit: 0, nh: 0 }; f.st = 'atk'; if (f.y === 0) f.vx = 0;
      if (a.inv) f.inv = a.inv;
      sfx(k === 'kick' || k === 'lowkick' ? 200 : 320, 'triangle', 0.07, 0.025, 150);
    },
    flash(f, a) { this.fx.push({ kind: 'flash', x: f.x, y: GY + f.y - 80, t: 0, ttl: 0.35, col: f.isP ? '#fde047' : '#f87171' }); sfx(520, 'sawtooth', 0.25, 0.04, 140); },
    fighter(f, o, dt) {
      this.phys(f, dt);
      if (f.st !== 'down' && f.st !== 'air' && f.st !== 'ko' && !f.atk && f.y === 0) f.face = o.x >= f.x ? 1 : -1;
      f.meter = Math.min(100, f.meter + dt * 1.2);
      if (!f.atk) { if (f.st === 'atk') f.st = 'idle'; return; }
      const A = f.atk, a = ATK[A.k]; A.t += dt;
      if (a.dash && A.t > a.s && A.t < a.s + a.a) f.vx = a.dash * f.face;
      if (a.up && A.t > a.s && A.t < a.s + 0.12 && f.y === 0) { f.vy = -430; f.y = -1; f.vx = 70 * f.face; }
      if (a.proj && !A.hit && A.t >= a.s) { A.hit = 1; this.proj.push({ x: f.x + f.face * 40, y: GY + f.y - BODY * 0.72, vx: 330 * f.face, o: f, t: 0, dmg: Math.round(11 * (f.def.dmgMul || 1) * (f.isP ? 1 : f.L.dmg)) }); sfx(700, 'square', 0.12, 0.02, 300); }
      if (!a.proj && A.t >= a.s && A.t <= a.s + a.a) {
        const can = a.multi ? (A.t - (A.lastM || 0) >= a.multi) : !A.hit;
        if (can) {
          const dx = (o.x - f.x) * f.face, dy = Math.abs(o.y - f.y);
          if (dx > -12 && dx < a.range + 22 && dy < (a.air || a.up ? 130 : 70) && o.st !== 'ko' && !(a.low && o.y < -30)) {
            A.hit = 1; A.lastM = A.t; this.hitF(f, o, a, A.k);
          }
        }
      }
      if (A.t > a.s + a.a + a.r) { f.atk = null; f.st = f.y < 0 ? 'jump' : 'idle'; if (a.dash) f.vx = 0; }
    },
    hitF(f, o, a, k) {
      if (o.inv > 0 || o.st === 'down') return;
      const blocking = o.guard && !o.atk && o.stun <= 0 && !a.unblock && (!a.low || o.crouch || !o.isP) && o.y === 0;
      const mul = (f.def.dmgMul || 1) * (f.isP ? 1 : f.L.dmg) * (o.isP ? 1 : 1 / (o.L.hp > 1.4 ? 1.05 : 1));
      if (blocking) {
        const chip = a.cost ? Math.round(a.dmg * 0.15 * mul) : 0; o.hp = Math.max(1, o.hp - chip); o.vx = 160 * f.face; o.stun = 0.12; o.meter = Math.min(100, o.meter + 3);
        this.spark(o.x - f.face * 14, GY + o.y - BODY * 0.6, '#93c5fd', 'BLOQUEA'); sfx(900, 'square', 0.05, 0.03, 600); this.stop = 0.04; return;
      }
      const dmg = Math.round(a.dmg * mul * (o.crouch && !a.low ? 0.9 : 1));
      o.hp = Math.max(0, o.hp - dmg); o.atk = null; o.stun = a.stun; o.vx = a.kb * f.face; o.guard = false;
      f.meter = Math.min(100, f.meter + 7); o.meter = Math.min(100, o.meter + 5);
      if (this.pt - f.lastHit < 0.9) f.combo++; else f.combo = 1; f.lastHit = this.pt;
      if (f.isP) { this.stats.hits++; this.stats.maxCombo = Math.max(this.stats.maxCombo, f.combo); }
      if (a.kd || o.y < 0) { o.st = 'air'; o.vy = a.up ? -380 : -260; o.y = Math.min(o.y, -1); o.vx = (a.kb + 60) * f.face; }
      else o.st = 'hit';
      this.spark(o.x - f.face * 10, GY + o.y - BODY * (a.low ? 0.25 : a.leg ? 0.5 : 0.7), dmg >= 12 ? '#fde047' : '#fff', pick(dmg >= 12 ? ['¡CRACK!', '¡ZASCA!', '¡HOSTIÓN!'] : ['¡PAM!', '¡ZAS!', '¡TOMA!', '¡PUM!']));
      if (f.combo >= 3) this.fx.push({ kind: 'combo', n: f.combo, side: f.isP ? 0 : 1, t: 0, ttl: 1 });
      sfx(dmg >= 12 ? 70 : 130, 'square', 0.1, 0.07, 40); this.stop = dmg >= 12 ? 0.11 : 0.06; this.shake = dmg >= 12 ? 7 : 3;
      if (o.hp <= 0) this.ko(o);
    },
    projTick(dt) {
      const P = this.P, E = this.E;
      for (const p of this.proj) {
        p.t += dt; p.x += p.vx * dt; const tg = p.o === P ? E : P;
        if (Math.abs(p.x - tg.x) < 24 && tg.y > -90 && tg.st !== 'ko' && tg.st !== 'down') {
          p.dead = 1; if (tg.inv > 0) { p.dead = 0; continue; }
          this.hitF(p.o, tg, { dmg: p.dmg, kb: 120, stun: 0.35, cost: 1 }, 'proj'); this.glass(p.x, p.y);
        }
        if (p.x < -20 || p.x > LW + 20) p.dead = 1;
      }
      for (const a of this.proj) for (const b of this.proj) if (a !== b && a.o !== b.o && !a.dead && !b.dead && Math.abs(a.x - b.x) < 20) { a.dead = b.dead = 1; this.glass((a.x + b.x) / 2, a.y); }
      this.proj = this.proj.filter(p => !p.dead);
    },
    ko(f, time) {
      if (this.phase !== 'fight') return; const w = f === this.P ? this.E : this.P;
      f.hp = time ? f.hp : 0; f.st = 'ko'; f.atk = null; if (!time) { f.vy = -300; f.y = -1; f.vx = 180 * w.face; }
      w.wins++; this.phase = 'ko'; this.pt = 0; this.slow = time ? 1 : 0.4; setTimeout(() => this.slow = 1, 900);
      if (w.isP && w.hp === w.hpMax) this.stats.perfect = true;
      this.say(time ? 'TIEMPO' : 'K.O.', time ? '#fbbf24' : '#ef4444', 2); sfx(60, 'sawtooth', 0.6, 0.08, 30);
    },
    endRound() {
      const P = this.P, E = this.E, need = this.cfg.rounds || 2;
      if (P.wins >= need || E.wins >= need) { this.phase = 'end'; this.pt = 0; const win = P.wins > E.wins; P.st = win ? 'win' : 'ko'; E.st = win ? 'ko' : 'win'; this.say(win ? (this.stats.perfect ? '¡PERFECTO!' : '¡GANAS!') : 'HAS PERDIDO', win ? '#4ade80' : '#f87171', 2.4); return; }
      this.round++; this.newRound();
    },
    spark(x, y, col, txt) { this.fx.push({ kind: 'spark', x, y, col, t: 0, ttl: 0.28 }); if (txt) this.fx.push({ kind: 'word', x, y: y - 20, txt, col, t: 0, ttl: 0.7, r: rnd(-0.2, 0.2) }); },
    glass(x, y) { for (let i = 0; i < 9; i++) this.fx.push({ kind: 'shard', x, y, vx: rnd(-140, 140), vy: rnd(-220, -40), t: 0, ttl: 0.6 }); sfx(1400, 'triangle', 0.15, 0.03, 2400); },
    dust(x) { for (let i = 0; i < 6; i++) this.fx.push({ kind: 'dust', x: x + rnd(-24, 24), y: GY, vx: rnd(-40, 40), t: 0, ttl: 0.5 }); },

    // ---------- dibujo ----------
    render() {
      const g = this.g, R = this.R; g.setTransform(R, 0, 0, R, 0, 0); g.imageSmoothingEnabled = true;
      const sx = this.shake ? rnd(-this.shake, this.shake) : 0, sy = this.shake ? rnd(-this.shake, this.shake) * 0.6 : 0;
      g.save(); g.translate(sx, sy);
      this.bg(g);
      const all = [this.P, this.E].sort((a, b) => (a.atk ? 1 : 0) - (b.atk ? 1 : 0));
      all.forEach(f => this.shadow(g, f)); all.forEach(f => this.drawF(g, f));
      this.proj.forEach(p => this.drawProj(g, p));
      this.drawFx(g);
      g.restore();
      this.hud(g);
    },
    bg(g) {
      if (!this.bgC) { const c = document.createElement('canvas'); c.width = Math.round(LW * this.R); c.height = Math.round(LH * this.R); const x = c.getContext('2d'); x.setTransform(this.R, 0, 0, this.R, 0, 0); this.paintBg(x, this.venue); this.bgC = c; }
      const t = this.pt;
      if (this.venue === 'bar') { const im = Art.fondoBar || (Art.fondoBar = CharArt.load('assets/lucha/fondo_bar.webp')); if (CharArt.ok(im)) {
        // panorámica del bar: el suelo del dibujo (y≈195) coincide con el del combate y se desplaza con los luchadores
        const sc = 1.22, w = im.naturalWidth * sc, h = im.naturalHeight * sc, mid = (this.P.x + this.E.x) / 2, x = Math.max(LW - w, Math.min(0, -(w - LW) / 2 - (mid - LW / 2) * 0.55)), top = GY - 192 * sc;
        if (top > 0) { g.drawImage(im, 0, 0, im.naturalWidth, 14, x, 0, w, top + 2); const sh = g.createLinearGradient(0, 0, 0, top); sh.addColorStop(0, 'rgba(8,5,3,.85)'); sh.addColorStop(1, 'rgba(8,5,3,.15)'); g.fillStyle = sh; g.fillRect(0, 0, LW, top + 2); }
        g.drawImage(im, x, top, w, h); if (top + h < LH) { g.fillStyle = '#2a1a10'; g.fillRect(0, top + h, LW, LH - top - h); } return;
      } }
      if (this.venue === 'calle') { const im = Art.fondoCalle || (Art.fondoCalle = CharArt.load('assets/lucha/fondo_calle.webp')); if (CharArt.ok(im)) {
        // fachada de noche: el asfalto (y≈830 del dibujo) bajo los pies; se desplaza un poco con los luchadores
        const k = LH / im.naturalHeight * 1.12, w = im.naturalWidth * k, h = im.naturalHeight * k, mid = (this.P.x + this.E.x) / 2, x = Math.max(LW - w, Math.min(0, -(w - LW) / 2 - (mid - LW / 2) * 0.12)), top = Math.min(0, Math.max(LH - h, GY - 830 * k));
        g.drawImage(im, x, top, w, h); return;
      } }
      g.drawImage(this.bgC, 0, 0, LW, LH);
      // público que se mueve
      g.save();
      for (let i = 0; i < 14; i++) { const x = 18 + i * 46 + (i % 2) * 10, j = Math.abs(Math.sin(t * (3 + i % 3) + i)) * (this.phase === 'ko' ? 9 : 3), h = 46 + (i * 7) % 14; g.fillStyle = i % 2 ? '#0d0b10' : '#16121b'; g.beginPath(); g.ellipse(x, GY - 104 - h - j, 11, 12, 0, 0, 7); g.fill(); g.fillRect(x - 15, GY - 96 - h - j, 30, h + 10); if ((i + Math.floor(t * 2)) % 5 === 0) { g.fillRect(x + 10, GY - 120 - h - j, 6, 22); } }
      g.restore();
      if (this.venue === 'descampado') { const f = 0.6 + 0.4 * Math.sin(t * 11) * Math.sin(t * 7); g.fillStyle = `rgba(251,146,60,${0.18 * f})`; g.beginPath(); g.ellipse(560, GY - 20, 90, 60, 0, 0, 7); g.fill(); g.fillStyle = '#f97316'; for (let i = 0; i < 5; i++) { const h = 14 + Math.sin(t * 9 + i) * 6; g.beginPath(); g.ellipse(548 + i * 6, GY - 66 - h / 2, 4, h / 2, 0, 0, 7); g.fill(); } }
    },
    paintBg(x, v) {
      const sky = x.createLinearGradient(0, 0, 0, GY);
      if (v === 'bar') {
        x.fillStyle = '#2a1a12'; x.fillRect(0, 0, LW, GY);
        x.fillStyle = '#3b2416'; for (let i = 0; i < LW; i += 34) x.fillRect(i, 0, 3, 150);
        x.fillStyle = '#1d4d3a'; x.fillRect(0, 150, LW, GY - 150); x.fillStyle = 'rgba(255,255,255,.05)'; for (let yy = 150; yy < GY; yy += 18) for (let xx = (yy / 18 % 2) * 18; xx < LW; xx += 36) x.fillRect(xx, yy, 17, 17);
        x.fillStyle = '#4a2c17'; x.fillRect(20, 40, 240, 14); x.fillRect(20, 92, 240, 14);
        const bc = ['#15803d', '#a16207', '#b91c1c', '#e5e7eb', '#166534', '#92400e']; for (let i = 0; i < 20; i++) { x.fillStyle = bc[i % 6]; x.fillRect(28 + i * 11, 14 + (i % 3) * 2, 7, 26 - (i % 3) * 2); x.fillStyle = bc[(i + 3) % 6]; x.fillRect(28 + i * 11, 68 + (i % 2) * 3, 7, 24 - (i % 2) * 3); }
        x.shadowColor = '#22d3ee'; x.shadowBlur = 14; x.fillStyle = '#67e8f9'; x.font = 'bold 24px "Chakra Petch",sans-serif'; x.textAlign = 'center'; x.fillText('BAR EL CHATO', 470, 136); x.shadowBlur = 0;
        x.fillStyle = '#111'; x.fillRect(290, 76, 74, 54); x.fillStyle = '#3f6212'; x.fillRect(296, 82, 62, 42); x.fillStyle = '#ecfccb'; x.fillRect(326, 82, 2, 42);
        x.fillStyle = '#7c2d12'; x.fillRect(530, 76, 70, 92); x.fillStyle = '#fde68a'; x.font = 'bold 11px sans-serif'; x.fillText('RUMBA', 565, 110); x.fillText('84', 565, 130);
      } else if (v === 'descampado') {
        sky.addColorStop(0, '#0b1026'); sky.addColorStop(1, '#3b1d2e'); x.fillStyle = sky; x.fillRect(0, 0, LW, GY);
        x.fillStyle = '#fff'; for (let i = 0; i < 40; i++) x.fillRect((i * 97) % LW, (i * 53) % 120, 1.5, 1.5);
        x.fillStyle = '#121019'; [[0, 70, 90], [86, 40, 120], [200, 90, 80], [300, 30, 130], [430, 60, 100], [530, 20, 110]].forEach(([bx, by, bw]) => { x.fillRect(bx, by + 40, bw, GY); for (let wy = by + 52; wy < GY - 120; wy += 16) for (let wx = bx + 8; wx < bx + bw - 8; wx += 14) { if (((wx * 7 + wy * 3) % 11) < 3) { x.fillStyle = '#fbbf24'; x.fillRect(wx, wy, 6, 8); x.fillStyle = '#121019'; } } });
        x.strokeStyle = 'rgba(160,160,170,.4)'; x.lineWidth = 1; for (let i = -GY; i < LW; i += 12) { x.beginPath(); x.moveTo(i, GY - 40); x.lineTo(i + 60, GY - 100); x.stroke(); x.beginPath(); x.moveTo(i + 60, GY - 40); x.lineTo(i, GY - 100); x.stroke(); }
        x.fillStyle = '#44403c'; x.fillRect(530, GY - 60, 46, 60); x.fillStyle = '#292524'; x.fillRect(530, GY - 60, 46, 6);
      } else {
        x.fillStyle = '#6b2d1f'; x.fillRect(0, 0, LW, GY);
        for (let yy = 0; yy < GY; yy += 12) for (let xx = (yy / 12 % 2) * 16; xx < LW; xx += 32) { x.fillStyle = ((xx + yy) % 5) ? '#7c3a26' : '#5b2618'; x.fillRect(xx, yy, 30, 10); }
        x.fillStyle = '#57534e'; x.fillRect(220, 60, 200, 200); x.fillStyle = '#78716c'; for (let yy = 64; yy < 258; yy += 8) x.fillRect(222, yy, 196, 3);
        x.font = 'bold 38px "Chakra Petch",sans-serif'; x.textAlign = 'center'; x.lineWidth = 5; x.strokeStyle = '#111'; x.strokeText("B'84", 320, 170); x.fillStyle = '#f472b6'; x.fillText("B'84", 320, 170);
        x.font = 'bold 22px "Chakra Petch",sans-serif'; x.strokeText('BESÒS', 110, 120); x.fillStyle = '#38bdf8'; x.fillText('BESÒS', 110, 120); x.strokeText('LA MINA', 530, 150); x.fillStyle = '#facc15'; x.fillText('LA MINA', 530, 150);
        x.fillStyle = '#1f2937'; x.fillRect(600, 10, 6, GY - 10); x.fillStyle = '#fde68a'; x.beginPath(); x.ellipse(590, 14, 18, 6, 0, 0, 7); x.fill();
      }
      // suelo
      const fl = x.createLinearGradient(0, GY - 20, 0, LH); fl.addColorStop(0, v === 'bar' ? '#5b4636' : v === 'descampado' ? '#3f2e22' : '#3f3f46'); fl.addColorStop(1, '#0c0a09');
      x.fillStyle = fl; x.fillRect(0, GY - 18, LW, LH);
      if (v === 'bar') { for (let i = -10; i < 30; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.18)'; x.beginPath(); x.moveTo(i * 40, GY - 18); x.lineTo(i * 40 + 40, GY - 18); x.lineTo(i * 70 + 70 - 200, LH); x.lineTo(i * 70 - 200, LH); x.fill(); } }
      if (v === 'descampado') { x.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 30; i++) x.fillRect((i * 71) % LW, GY - 10 + (i * 13) % 40, 18, 3); }
      x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(0, GY - 18, LW, 3);
    },
    shadow(g, f) { const s = clamp(1 + f.y / 260, 0.4, 1); g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(f.x, GY + 2, 34 * s, 8 * s, 0, 0, 7); g.fill(); },
    drawF(g, f) {
      const A = Art.get(f.def), sc = A.sc, a = f.atk ? ATK[f.atk.k] : null, at = f.atk ? f.atk.t : 0;
      const sid = A.sideId || A.id; A.id9 = sid; const side = Art.sideImg(sid); f._sh = Art.SIDE_H[sid] || 128;
      g.save(); g.translate(f.x, GY + f.y);
      if ((f.stun > 0 || f.st === 'hit') && f.st !== 'ko') g.translate(-f.face * 3 * Math.sin(this.pt * 60), 0);
      g.scale(f.face, 1);
      if (side) {   // arte de lucha propio: sin rotar el cuerpo salvo embestida y gancho
        const r = a && a.dash && at > a.s ? 0.3 : a && a.up && at > a.s ? -0.25 : 0; g.rotate(r);
        if (f.st === 'win') g.translate(0, -Math.abs(Math.sin(this.pt * 6)) * 10);
        this.blitSide(g, side, f, a, at); g.restore();
        if (f.st === 'ko' && f.y === 0) { g.font = '16px sans-serif'; g.textAlign = 'center'; for (let i = 0; i < 3; i++) { const an = this.pt * 3 + i * 2.1; g.fillText('★', f.x - f.face * 40 + Math.cos(an) * 18, GY - 26 + Math.sin(an) * 6); } }
        return;
      }
      let rot = 0, sy = 1, img = A.idle, col = A.idleCol || 0;
      const bh = BODY, sh = -bh * 0.72, hip = -bh * 0.46;
      if (f.st === 'walk') { img = A.walk; col = (A.walk0 || 0) + ((f.ph * 1.2) | 0) % A.wc; }
      else if (f.st === 'idle' || f.st === 'win') sy = 1 + Math.sin(this.pt * 4 + (f.isP ? 0 : 1)) * 0.012;
      if (f.crouch && !a) sy = 0.7;
      if (f.st === 'jump') { img = A.walk; col = (A.walk0 || 0) + 2; rot = 0.08; }
      if (f.guard && !a && f.stun <= 0) rot = -0.08;
      if (f.st === 'hit' || f.stun > 0) rot = -0.2;
      if (f.st === 'air') rot = -0.6 - Math.min(0.9, -f.y / 150);
      if (f.st === 'down' || f.st === 'ko' && f.y === 0) { rot = -Math.PI / 2; g.translate(-bh * 0.35, -6); }
      if (a) {
        const ph = at < a.s ? at / a.s : at < a.s + a.a ? 1 : 1 - (at - a.s - a.a) / a.r;
        if (a.dash) { rot = 0.45 * ph; img = A.walk; col = (A.walk0 || 0) + 1; }
        else if (a.up) rot = -0.15 * ph;
        else if (a.leg) rot = (a.low ? 0.1 : -0.16) * ph;
        else rot = 0.1 * ph;
        if (a.low && !a.leg) sy = 0.75;
        if (A.combat && CharArt.ok(A.combat) && (a.arm || a.stick || a.chain)) { img = A.combat; col = ph >= 1 ? 2 : 1; }
        if (a.low) sy = Math.min(sy, 0.72);
      }
      if (f.st === 'win') { rot = 0; g.translate(0, -Math.abs(Math.sin(this.pt * 6)) * 10); }
      if (a && a.dash && at > a.s && at < a.s + a.a) { for (let i = 1; i <= 3; i++) { g.save(); g.globalAlpha = 0.18 / i; g.translate(-i * 18, 0); g.rotate(rot); this.blit(g, A, img, col, sc, sy); g.restore(); } }
      g.rotate(rot);
      if (side) this.blitSide(g, side, f, a, at); else {
        if (a && a.leg) this.limb(g, A, 'leg', a, at, hip, bh, true);
        if (!CharArt.ok(img)) { g.fillStyle = A.jacket; g.fillRect(-16, -bh, 32, bh * 0.55); g.fillStyle = A.pants; g.fillRect(-14, -bh * 0.46, 28, bh * 0.46); g.fillStyle = '#e0b088'; g.beginPath(); g.arc(0, -bh - 10, 14, 0, 7); g.fill(); }
        else this.blit(g, A, img, col, sc, sy);
        if (a && (a.arm || a.stick || a.chain) && !(img === A.combat && !a.stick && !a.chain && !a.up && !a.proj && !a.multi)) this.limb(g, A, 'arm', a, at, sh * sy, bh, false);
        if (a && a.leg) this.limb(g, A, 'leg', a, at, hip, bh, false);
        if (f.guard && !a && f.stun <= 0 && f.st !== 'down') { g.strokeStyle = A.jacket; g.lineCap = 'round'; g.lineWidth = 11; g.beginPath(); g.moveTo(6, sh + 10); g.lineTo(22, sh - 6); g.moveTo(10, sh + 18); g.lineTo(24, sh + 2); g.stroke(); g.fillStyle = '#e0b088'; g.beginPath(); g.arc(23, sh - 7, 6, 0, 7); g.arc(25, sh + 2, 6, 0, 7); g.fill(); }
      }
      g.restore();
      if (f.st === 'ko' || f.st === 'down') { if (f.st === 'ko' && f.y === 0) { g.font = '16px sans-serif'; g.textAlign = 'center'; for (let i = 0; i < 3; i++) { const an = this.pt * 3 + i * 2.1; g.fillText('★', f.x - f.face * bh * 0.35 + Math.cos(an) * 18, GY - 30 + Math.sin(an) * 6); } } }
    },
    blit(g, A, img, col, sc, sy) {
      if (!CharArt.ok(img)) return; const row = 0;
      g.save(); g.scale(sc, sc * sy); g.drawImage(img, col * A.cw, row * A.ch, A.cw, A.ch, -A.fx, -A.fy, A.cw, A.ch); g.restore();
    },
    blitSide(g, im, f, a, at) {   // celdas 160x200, pie (80,190), filas: 0 quieto 1 andar 2 puño 3 patada 4 guardia 5 agachado 6 salto 7 golpe 8 KO 9 poder
      let r = 0, c = ((this.pt / 0.16) | 0) % 4;
      if (a) {
        const k = f.atk.k, ph = at < a.s ? (at / a.s < 0.5 ? 0 : 1) : at < a.s + a.a ? 2 : 3;
        if (a.dash) { r = 1; c = ((at / 0.1) | 0) % 6; }
        else if (k === 'airkick') { r = 3; c = 2; }
        else if (a.leg) { r = 3; c = ph; }
        else if (a.proj || (a.cost && !a.up && !a.multi)) { r = 9; c = ph; if (Art.N9[Art.get(f.def).id] === 5) c = at < a.s ? ph : at < a.s + a.a ? (at - a.s < a.a / 2 ? 2 : 3) : 4; }
        else if (a.multi) { r = 2; c = ((at / 0.07) | 0) % 2 ? 2 : 1; }
        else { r = 2; c = a.up ? Math.max(1, Math.min(2, ph)) : ph; }
      }
      else if (f.st === 'ko' || f.st === 'down' || f.st === 'air') { r = 8; c = f.y < -40 ? 0 : f.y < 0 ? 1 : 2; }
      else if (f.st === 'hit' || f.stun > 0) { r = 7; c = f.stun > 0.15 ? 1 : 0; }
      else if (f.st === 'jump' || f.y < 0) { r = 6; c = f.vy < -150 ? 0 : f.vy < 150 ? 1 : 2; }
      else if (f.guard) { r = 4; c = 1; }
      else if (f.crouch) { r = 5; c = 1; }
      else if (f.st === 'walk') { r = 1; c = ((f.ph * 1.2) | 0) % 6; }
      const s = BODY / (f._sh || 138);
      if (r === 9) { const W9 = Art.wide9(Art.get(f.def).id9 || Art.get(f.def).id); if (W9) { g.drawImage(W9, c * 320, 0, 320, 200, -160 * s, -190 * s, 320 * s, 200 * s); return; } }
      g.drawImage(im, c * 160, r * 200, 160, 200, -80 * s, -190 * s, 160 * s, 200 * s);
    },
    limb(g, A, kind, a, at, y0, bh, back) {
      const ph = at < a.s ? at / a.s : at < a.s + a.a ? 1 : Math.max(0, 1 - (at - a.s - a.a) / a.r);
      g.save(); g.lineCap = 'round';
      if (kind === 'leg') {
        if (back) { g.restore(); return; }
        const reach = (a.range - 6) * ph, ty = a.low ? -10 : a.air ? y0 + 16 : y0 - 6;
        g.strokeStyle = A.pants; g.lineWidth = 15; g.beginPath(); g.moveTo(0, y0); g.lineTo(reach * 0.55, (y0 + ty) / 2 - 4); g.lineTo(reach, ty); g.stroke();
        g.fillStyle = '#1c1917'; g.beginPath(); g.ellipse(reach + 5, ty, 11, 7, 0, 0, 7); g.fill();
      } else {
        let reach = (a.range - 10) * ph, ty = y0 + 4;
        if (a.up) ty = y0 - 60 * ph; if (a.proj) { reach = 30 * ph; ty = y0 - 30 * (1 - ph); }
        if (a.multi) reach = (a.range - 10) * (0.5 + 0.5 * Math.abs(Math.sin(at * 26)));
        if (a.stick || a.chain) reach = Math.min(reach, 40);
        g.strokeStyle = A.jacket; g.lineWidth = 12; g.beginPath(); g.moveTo(2, y0); g.lineTo(reach * 0.5, y0 + (ty - y0) * 0.5 + 6); g.lineTo(reach, ty); g.stroke();
        g.fillStyle = '#e0b088'; g.beginPath(); g.arc(reach + 3, ty, 7, 0, 7); g.fill();
        if (a.stick && ph > 0.3) { g.strokeStyle = a.stick; g.lineWidth = 6; g.beginPath(); g.moveTo(reach, ty); const an = -1.2 + 1.3 * ph; g.lineTo(reach + Math.cos(an) * 70, ty + Math.sin(an) * 70); g.stroke(); }
        if (a.chain && ph > 0.3) { g.strokeStyle = '#9ca3af'; g.lineWidth = 2; for (let i = 1; i <= 12; i++) { const k = i / 12, xx = reach + (a.range - 30) * k * ph, yy = ty + Math.sin(k * 3 + at * 20) * 6 + k * 30; g.beginPath(); g.ellipse(xx, yy, 3, 2, 0, 0, 7); g.stroke(); } }
        if (a.up && ph > 0.5) { g.fillStyle = 'rgba(251,146,60,.6)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(reach + rnd(-8, 8), ty + 14 + i * 12, 6 - i, 0, 7); g.fill(); } }
      }
      g.restore();
    },
    drawProj(g, p) {
      g.save(); g.translate(p.x, p.y);
      const own = p.o && p.o.def && p.o.def._art && (p.o.def._art.sideId || p.o.def._art.id), ob = own && Art.ownBottle(own), bt = ob || Art.bottle || (Art.bottle = CharArt.load('assets/lucha/botella.webp'));
      if (CharArt.ok(bt)) { g.fillStyle = 'rgba(254,243,199,.35)'; for (let i = 1; i < 5; i++) { g.beginPath(); g.arc(-Math.sign(p.vx) * i * 9, Math.sin(p.t * 30 + i) * 2, 6 - i, 0, 7); g.fill(); } g.rotate(p.t * 18 * Math.sign(p.vx)); { const bw = Math.min(47, bt.naturalWidth), bh = bw * bt.naturalHeight / bt.naturalWidth; g.drawImage(bt, -bw / 2, -bh / 2, bw, bh); } g.restore(); return; }
      g.fillStyle = 'rgba(254,243,199,.35)'; for (let i = 1; i < 5; i++) { g.beginPath(); g.arc(-Math.sign(p.vx) * i * 9, Math.sin(p.t * 30 + i) * 2, 6 - i, 0, 7); g.fill(); }
      g.rotate(p.t * 18 * Math.sign(p.vx)); g.fillStyle = '#166534'; g.fillRect(-6, -14, 12, 22); g.fillRect(-3, -22, 6, 9); g.fillStyle = '#fbbf24'; g.fillRect(-6, -6, 12, 7); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(-4, -12, 2, 16);
      g.restore();
    },
    drawFx(g) {
      for (const f of this.fx) {
        const k = f.t / f.ttl; g.save();
        if (f.kind === 'spark') { g.translate(f.x, f.y); g.globalAlpha = 1 - k; g.fillStyle = f.col; g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 8 + 10 * k : 22 + 20 * k, an = i / 16 * 6.283; g.lineTo(Math.cos(an) * r, Math.sin(an) * r); } g.fill(); }
        else if (f.kind === 'word') { g.translate(f.x, f.y - 30 * k); g.rotate(f.r); g.globalAlpha = 1 - k * k; g.font = 'bold 22px "Chakra Petch",sans-serif'; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#111'; g.strokeText(f.txt, 0, 0); g.fillStyle = f.col; g.fillText(f.txt, 0, 0); }
        else if (f.kind === 'shard') { f.x += f.vx * 0.016; f.vy += 18; f.y += f.vy * 0.016; g.globalAlpha = 1 - k; g.fillStyle = '#86efac'; g.fillRect(f.x, f.y, 4, 3); }
        else if (f.kind === 'dust') { g.globalAlpha = 0.5 * (1 - k); g.fillStyle = '#a8a29e'; g.beginPath(); g.arc(f.x + f.vx * k, f.y - 8 * k, 6 + 10 * k, 0, 7); g.fill(); }
        else if (f.kind === 'flash') { g.globalAlpha = 0.5 * (1 - k); g.fillStyle = f.col; g.beginPath(); g.arc(f.x, f.y, 30 + 80 * k, 0, 7); g.fill(); g.globalAlpha = 0.15 * (1 - k); g.fillRect(0, 0, LW, LH); }
        else if (f.kind === 'combo') { g.globalAlpha = 1 - k * k; g.font = 'bold 20px "Chakra Petch",sans-serif'; g.textAlign = f.side ? 'right' : 'left'; g.lineWidth = 4; g.strokeStyle = '#000'; const x = f.side ? LW - 16 : 16; g.strokeText(f.n + ' GOLPES', x, 116); g.fillStyle = '#fbbf24'; g.fillText(f.n + ' GOLPES', x, 116); }
        g.restore();
      }
    },
    hud(g) {
      const P = this.P, E = this.E, W2 = 250;
      const bar = (f, x, dir) => {
        g.fillStyle = '#000'; g.fillRect(x - (dir < 0 ? W2 : 0) - 2, 18, W2 + 4, 18);
        g.fillStyle = '#7f1d1d'; g.fillRect(x - (dir < 0 ? W2 : 0), 20, W2, 14);
        const w = W2 * f.hp / f.hpMax; f._hd = f._hd == null ? w : Math.max(w, f._hd - 1.2);
        g.fillStyle = '#fca5a5'; g.fillRect(dir < 0 ? x - f._hd : x, 20, f._hd, 14);
        g.fillStyle = f.hp / f.hpMax > 0.3 ? '#facc15' : '#ef4444'; g.fillRect(dir < 0 ? x - w : x, 20, w, 14);
        g.font = 'bold 13px "Chakra Petch",sans-serif'; g.textAlign = dir < 0 ? 'right' : 'left'; g.fillStyle = '#000'; g.fillText(f.def.name, x + (dir < 0 ? -1 : 1) * 2 + 1, 51); g.fillStyle = '#fff'; g.fillText(f.def.name + (f.def.boss ? ' ☠' : ''), x + (dir < 0 ? -1 : 1) * 2, 50);
        for (let i = 0; i < (this.cfg.rounds || 2); i++) { g.fillStyle = i < f.wins ? '#fbbf24' : 'rgba(255,255,255,.2)'; g.beginPath(); g.arc(x + (dir < 0 ? -W2 + 8 + i * 16 : W2 - 8 - i * 16), 58, 5, 0, 7); g.fill(); }
        // mala leche
        const land = this.el && this.el.classList.contains('land'), mw = land ? 120 : 150, my = land ? 78 : LH - 20, mx = dir < 0 ? LW - 14 - mw : 14; g.fillStyle = '#000'; g.fillRect(mx - 2, my - 2, mw + 4, 12); g.fillStyle = f.meter >= 100 ? (Math.sin(this.pt * 12) > 0 ? '#f97316' : '#fde047') : '#3b82f6'; g.fillRect(dir < 0 ? mx + mw - mw * f.meter / 100 : mx, my, mw * f.meter / 100, 8);
        g.fillStyle = 'rgba(0,0,0,.6)'; for (let i = 1; i < 10; i++) g.fillRect(mx + i * mw / 10, my, 1, 8);
        g.font = 'bold 10px "Share Tech Mono",monospace'; g.textAlign = dir < 0 ? 'right' : 'left'; g.fillStyle = '#bfdbfe'; g.fillText('MALA LECHE', dir < 0 ? mx + mw : mx, my - 5);
      };
      bar(P, LW / 2 - 28, -1); bar(E, LW / 2 + 28, 1);
      g.fillStyle = '#000'; g.fillRect(LW / 2 - 24, 12, 48, 32); g.strokeStyle = '#fbbf24'; g.lineWidth = 2; g.strokeRect(LW / 2 - 24, 12, 48, 32);
      g.font = 'bold 22px "Chakra Petch",sans-serif'; g.textAlign = 'center'; g.fillStyle = this.timer < 10 ? '#f87171' : '#fde68a'; g.fillText(Math.ceil(this.timer), LW / 2, 36);
      if (this.txt) { const T = this.txt, k = T.t / T.ttl, s = T.small ? 22 : 54 * (k < 0.15 ? 0.6 + k * 2.7 : 1); g.save(); g.globalAlpha = k > 0.8 ? (1 - k) * 5 : 1; g.font = `bold ${s | 0}px "Chakra Petch",sans-serif`; g.textAlign = 'center'; g.lineWidth = T.small ? 5 : 9; g.strokeStyle = '#000'; const y = T.small ? 96 : LH / 2 - 10; g.strokeText(T.txt, LW / 2, y); g.fillStyle = T.col; g.fillText(T.txt, LW / 2, y); g.restore(); }
    }
  };

  // ---------- peleas solo en horizontal (móvil) ----------
  const Rot = {
    el: null, fs: false,
    touch() { return ('ontouchstart' in window) || navigator.maxTouchPoints > 0; },
    portrait() { return this.touch() && window.innerHeight > window.innerWidth; },
    enter() {   // al empezar una pelea: Android (Chrome) pasa a pantalla completa y fija horizontal; iPhone no deja, ahí manda el aviso
      if (!this.touch()) return;
      try { const d = document.documentElement; if (!document.fullscreenElement && d.requestFullscreen) { d.requestFullscreen({ navigationUI: 'hide' }).then(() => { this.fs = true; try { screen.orientation.lock('landscape').catch(() => { }); } catch (e) { } }).catch(() => { }); } else { try { screen.orientation.lock('landscape').catch(() => { }); } catch (e) { } } } catch (e) { }
    },
    leave() {
      try { screen.orientation && screen.orientation.unlock && screen.orientation.unlock(); } catch (e) { }
      try { if (this.fs && document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => { }); } catch (e) { } this.fs = false; this.show(false);
    },
    show(on) {
      if (!this.el) { const st = document.createElement('style'); st.textContent = '#giraMovil{position:fixed;inset:0;z-index:100002;background:#050407;display:none;flex-direction:column;align-items:center;justify-content:center;gap:18px;color:#fde68a;font:700 20px "Chakra Petch",sans-serif;text-align:center;padding:20px}#giraMovil .gm{font-size:74px;animation:giraM 1.6s ease-in-out infinite}@keyframes giraM{0%,25%{transform:rotate(0)}55%,100%{transform:rotate(-90deg)}}#giraMovil small{color:#a8a29e;font:13px "Share Tech Mono",monospace}'; document.head.appendChild(st); const d = document.createElement('div'); d.id = 'giraMovil'; d.innerHTML = '<div class="gm">📱</div><div>GIRA EL MÓVIL PARA PELEAR</div><small>Las peleas se juegan en horizontal</small>'; document.body.appendChild(d); this.el = d; }
      this.el.style.display = on ? 'flex' : 'none';
    },
    // devuelve true si hay que esperar (móvil en vertical)
    wait() { const p = this.portrait(); this.show(p); return p; }
  };
  window.LuchaRot = Rot;

  window.Lucha = Lucha; window.LuchaArt = Art;

  // ---------- retos en la calle ----------
  const Retos = {
    t: 90, cur: null, cdPed: new WeakSet(),
    canFight() { const G = Game, P = G.player; return !P.inVehicle && !(typeof Interior !== 'undefined' && Interior.on) && !(typeof MG !== 'undefined' && MG.active) && !(typeof Escena !== 'undefined' && Escena.active) && !(window.Arena && Arena.on) && P.hp > 25; },
    nearPed(r, civ) { const G = Game, P = G.player; let best = null, bd = r; for (const p of G.peds || []) { if (p.crew || p.hp <= 0 || p.golpeGuard || p.abuela || p.war || p.role === 'police' || this.cdPed.has(p)) continue; if (civ && p.role === 'civil' && !p.bb && !p.hunter && p._nr != null && Art.hasSheet(p._nr)) { const d = Math.hypot(p.x - P.x, p.y - P.y); if (d < bd) { bd = d; best = p; } continue; } if (!(p.role === 'quinqui' || p.role === 'rival' || p.role === 'rival_lt' || p.hunter)) continue; const d = Math.hypot(p.x - P.x, p.y - P.y); if (d < bd) { bd = d; best = p; } } return best; },
    fight(p, theyChallenged) {
      const G = Game, P = G.player, def = Lucha.defFromPed(p), boss = !!def.boss;
      this.cur = null; this.cdPed.add(p);
      Lucha.start({ rival: def, venue: p.role === 'rival' || p.role === 'rival_lt' ? 'descampado' : 'calle', onEnd: (win) => {
        if (win) {
          const r = boss ? 0 : Math.round(rnd(60, 140)) + (p.role === 'rival' ? 60 : 0); P.pelas += r; try { Fama.add(boss ? 5 : 2, 'pelea'); } catch (e) { } try { G.addScore(boss ? 600 : 200, boss ? 'JEFE TUMBADO' : 'PELEA GANADA', '#fbbf24'); } catch (e) { }
          if (p.role === 'rival' || p.role === 'rival_lt' || p.hunter) { p.hp = 0; p.killedBy = 'hit'; } else { G.peds = G.peds.filter(q => q !== p); }
          showToast(boss ? '☠ ¡Has tumbado a un jefe!' : `🥊 Ganas la pelea. Le sacas ${r} PTA y se larga cojeando`);
        } else {
          const lost = Math.min(P.pelas, boss ? 150 : 70); P.pelas -= lost; P.hp = Math.max(20, Math.min(P.hp, 30)); try { Fama.add(-1); } catch (e) { }
          showToast(`🤕 Te han dado una buena. Pierdes ${lost} PTA`);
        }
      } });
    },
    offer(p) {
      const def = Lucha.defFromPed(p);
      openModal(`💢 ${def.name} TE RETA`, `<p style="margin:0">Se te planta delante con los puños en alto: <i>"${pick(['¿Qué miras, chaval?', 'Tú y yo. Aquí. Ahora.', 'Me han dicho que vas de duro por el barrio…', 'Este barrio es mío, pringao.'])}"</i></p>${def.boss ? '<p style="margin:6px 0 0;color:#f87171"><b>☠ Es un jefe: pega fuerte y sabe bloquear.</b></p>' : ''}`,
        `<button class="btn-84 btn-amber" onclick="closeModal();LuchaRetos.go()">🥊 ACEPTAR</button> <button class="btn-84 btn-blue" onclick="closeModal();LuchaRetos.no()">🐔 PASAR</button>`);
      this.pend = p;
    },
    go() { const p = this.pend; this.pend = null; if (p) this.fight(p, true); },
    no() { const p = this.pend; this.pend = null; if (p) this.cdPed.add(p); this.cur = null; try { Fama.add(-1); } catch (e) { } showToast('🐔 "¡Gallina!" Se ríe de ti delante de todos (−fama)'); },
    update(dt) {
      if (Lucha.on || !this.canFight()) return; const G = Game, P = G.player;
      if (this.cur) {
        const p = this.cur; if (!G.peds.includes(p) || p.hp <= 0) { this.cur = null; return; }
        const d = Math.hypot(p.x - P.x, p.y - P.y); if (d > 520) { this.cur = null; return; }
        const a = Math.atan2(P.y - p.y, P.x - p.x); p.angle = a; if (d > 34) { const nx = p.x + Math.cos(a) * 75 * dt, ny = p.y + Math.sin(a) * 75 * dt; if (!G.collidesWorld(nx, ny, 8)) { p.x = nx; p.y = ny; p.walkPhase = (p.walkPhase || 0) + dt * 7; } }
        else if (document.getElementById('modalOverlay').style.display !== 'flex') this.offer(p);
        return;
      }
      if (P.calenton >= 1 || (typeof Golpe !== 'undefined' && Golpe.ph > 0)) return;
      this.t -= dt; if (this.t > 0) return; this.t = rnd(110, 200);
      const p = this.nearPed(380, true); if (!p || p.role === 'rival_lt') return; this.cur = p;
      showToast(`💢 Un ${p.role === 'rival' ? 'matón de Bellvitge' : p.role === 'quinqui' ? 'quinqui' : (Lucha.defFromPed(p).name || 'vecino').toLowerCase()} viene a por ti con ganas de bronca…`);
    },
    mark(ctx) { const p = this.cur; if (!p) return; ctx.save(); ctx.font = '16px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('💢', p.x, p.y - 40 + Math.sin(Game.tick * 6) * 3); ctx.restore(); }
  };
  window.LuchaRetos = Retos;

  const wrap = (o, k, fn) => { const f = o[k]; o[k] = function () { return fn.call(this, f, ...arguments); }; };
  const boot = () => {
    if (typeof Game === 'undefined' || !Game.update || typeof V5 === 'undefined' || typeof CharArt === 'undefined') return setTimeout(boot, 300);
    wrap(Game, 'update', function (o, dt) { if (Lucha.on || (window.Arena && Arena.on)) return; const r = o.call(this, dt); try { Retos.update(dt); } catch (e) { } return r; });
    wrap(Game, 'render', function (o) { if (Lucha.on || (window.Arena && Arena.on)) return; return o.apply(this, [].slice.call(arguments, 1)); });
    wrap(V5, 'context', function (o) {
      const r = o.call(this); if (r) return r;
      if (!Retos.canFight()) return null; const p = Retos.nearPed(46); if (!p) return null;
      return { type: 'v5', icon: '🥊', label: 'RETAR', border: '#f87171', bg: 'rgba(127,29,29,0.92)', run: () => Retos.fight(p, false) };
    });
    wrap(V5, 'renderGround', function (o, ctx) { const r = o.call(this, ctx); try { Retos.mark(ctx); } catch (e) { } return r; });
  };
  boot();
})();
