/* ===== CONDUCCIÓN =====
   Una sola física para el jugador, la policía y los rivales de carrera (Conduccion.paso), choques con masa, policía que
   conduce y te pierde de vista, cámara, marcas de rueda, humo, daños y motor. El tráfico civil sigue sus carriles
   (05-game.js) y solo pasa a física cuando recibe un golpe (v.ko).
   Todo lo que se ajusta está en BASE y PERS. Documento: docs/CONDUCCION.md */
(function () {
  'use strict';
  const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrapA = a => Math.atan2(Math.sin(a), Math.cos(a)), hyp = Math.hypot;
  const VIS = 1.6, KY = 0.45;     // escala del dibujo y aplastamiento del suelo (los mismos que DirVeh)

  /* ---------- fichas ----------
     top: multiplicador de la velocidad de ficha · t90: segundos hasta el 90 % · fren: px/s² · g: agarre lateral máximo (px/s²)
     tras: 0..1 cuánto se va de atrás al acelerar girando · resp: rapidez de respuesta del volante · bal: balanceo · campo: cuánto le frena la tierra (1 = nada) */
  const BASE = { top: 0.86, t90: 2.7, fren: 520, g: 830, tras: 0.25, resp: 10, bal: 1, giro: 1, campo: 0.62, m: 1, snd: 'coche' };
  const PERS = {
    seat1430: { t90: 2.2, g: 760, tras: 1, bal: 1.1, snd: 'bravo' }, r5copa: { t90: 2.0, g: 990, resp: 13, giro: 1.06, bal: 0.8, m: 0.85, snd: 'bravo' },
    seat600: { t90: 3.1, g: 800, giro: 1.12, tras: 0.45, m: 0.65, snd: 'chico' }, seat127: { t90: 2.6, g: 860, giro: 1.05, m: 0.8, snd: 'chico' },
    dyane6: { t90: 3.4, g: 740, bal: 1.7, m: 0.65, snd: 'chico' }, c2cv: { t90: 3.7, g: 700, bal: 2.1, m: 0.62, snd: 'chico' }, r4l: { t90: 3.2, g: 760, bal: 1.6, m: 0.72, snd: 'chico' },
    solara: { t90: 2.6, g: 850 }, taxi: { t90: 2.8, g: 830 }, familiar: { t90: 3.1, g: 770, bal: 1.3, m: 1.15 }, limusina: { t90: 3.4, g: 720, resp: 6, bal: 1.4, m: 1.6 },
    zeta: { t90: 2.4, g: 880 }, seat131p: { t90: 2.3, g: 860, tras: 0.7 }, panda: { t90: 2.9, g: 840, m: 0.8, snd: 'chico' },
    santana: { t90: 3.0, g: 800, bal: 1.4, campo: 0.95, m: 1.35, snd: 'gordo' }, ambulancia: { t90: 2.9, g: 780, bal: 1.4, m: 1.5, snd: 'gordo' },
    avia: { t90: 3.9, fren: 380, g: 660, resp: 6, bal: 1.5, m: 2.1, snd: 'gordo' }, lechera: { t90: 3.6, fren: 390, g: 680, resp: 6.5, bal: 1.5, m: 2.2, snd: 'gordo' },
    blindado: { t90: 4.4, fren: 340, g: 660, resp: 5.5, bal: 1.2, m: 3.2, snd: 'gordo' }, basura: { t90: 5.4, fren: 290, g: 560, resp: 4.5, bal: 1.2, m: 3.8, snd: 'gordo' }, bus: { t90: 5.2, fren: 300, g: 560, resp: 4.2, bal: 1.3, m: 4, snd: 'gordo' },
    vespino: { t90: 2.3, g: 860, resp: 15, m: 0.25, snd: 'moto' }, derbi: { t90: 2.0, g: 900, resp: 15, m: 0.27, snd: 'moto' }, mobylette: { t90: 2.6, g: 820, resp: 15, m: 0.24, snd: 'moto' }, vespa: { t90: 2.4, g: 840, resp: 14, m: 0.28, snd: 'moto' },
    bultaco: { t90: 1.7, g: 900, resp: 15, campo: 1, m: 0.3, snd: 'moto' }, montesa: { t90: 1.7, g: 900, resp: 15, campo: 1, m: 0.3, snd: 'moto' }, moto_poli: { t90: 1.6, g: 960, resp: 15, m: 0.4, snd: 'moto' }
  };
  const cache = {};
  const ficha = (v) => {
    const mj = v.mej || 0, key = v.specKey + (mj ? '|' + (mj.motor || 0) + (mj.frenos || 0) + (mj.ruedas || 0) : '');
    let F = cache[key]; if (F) return F;
    const S = VEHICLES[v.specKey] || VEHICLES.r5copa, p = Object.assign({}, BASE, PERS[v.specKey]), M = mj || {};
    F = cache[key] = p; p.top = S.maxSpeed * p.top * (1 + 0.06 * (M.motor || 0)); p.t90 *= 1 - 0.12 * (M.motor || 0);
    p.fren *= 1 + 0.18 * (M.frenos || 0); p.g *= 1 + 0.11 * (M.ruedas || 0); p.giro *= S.turn;
    p.A = 1.472 * p.top / p.t90; p.R = Math.min(30, S.w * 0.4); p.w = S.w; p.h = S.h; p.hl = Math.max(0, (S.w - S.h) / 2); p.rad = S.h * 0.55;
    p.moto = p.snd === 'moto';
    return p;
  };

  const C = {
    on: true, ayuda: true, ficha, BASE, PERS, cache,
    visto: false, sinVer: 9, last: null, tVer: 0, lead: { x: 0, y: 0 }, lastV: null, lineas: 0,

    /* ---------- física ----------
       i = { st: -1..1, gas, fre, hb } · e = { top, grip, terr } multiplicadores del entorno. Solo cambia velocidad y ángulo; mover() desplaza. */
    paso(v, i, dt, e) {
      const F = ficha(v), top = F.top * (e.top || 1) * (v.boost > 0 ? 1.15 : 1);
      if (v.st === undefined) { v.st = 0; v.r = 0; }
      if (v.z > 0) { v.r *= Math.exp(-1.5 * dt); v.angle += v.r * dt; return; }
      const tasa = (Math.abs(i.st) < Math.abs(v.st) || i.st * v.st < 0 ? 9.5 : 6.5) * dt;
      v.st += clamp(i.st - v.st, -tasa, tasa);
      let c = Math.cos(v.angle), s = Math.sin(v.angle), f = v.vx * c + v.vy * s, l = -v.vx * s + v.vy * c;
      const af = Math.abs(f), slip = af > 12 ? Math.atan2(l, af) : 0, as = Math.abs(slip);
      // derrape: entra con el freno de mano (o de atrás con mucho gas) y se mantiene con gas
      if (!v.der && as > 0.16 && af > 90 && (i.hb || (F.tras > 0.6 && i.gas && Math.abs(v.st) > 0.7))) v.der = true; else if (v.der && (as < 0.09 || af < 55)) v.der = false;
      const sens = 1 / (1 + (af / 260) * (af / 260) * 0.6);
      let rT = v.st * F.giro * Math.min(1, af / 65) * sens * (i.hb ? 1.4 : v.der ? 1.15 : 1) * (f >= -4 ? 1 : -1);
      if (as > 0.05 && f > 0) rT += slip * (i.hb ? 0.5 : v.der ? (i.gas ? 1.0 : 2.6) : 2.2) + (as > 0.85 ? Math.sign(slip) * (as - 0.85) * 9 : 0);   // el morro busca la trayectoria: no hay trompos
      v.r += (rT - v.r) * (1 - Math.exp(-F.resp * dt)); v.angle += v.r * dt;
      if (C.ayuda && i.ayuda && Math.abs(i.st) < 0.08 && !v.der && f > 60 && Game.onRoadXY(v.x, v.y)) {   // ayuda: endereza con la calle al soltar el volante
        const d = wrapA(Math.round(v.angle / (Math.PI / 2)) * Math.PI / 2 - v.angle); if (Math.abs(d) < 0.3) v.angle += d * Math.min(1, 2.6 * dt);
      }
      c = Math.cos(v.angle); s = Math.sin(v.angle); f = v.vx * c + v.vy * s; l = -v.vx * s + v.vy * c;
      // agarre lateral con tope: por encima de él, el coche se va
      let G = 8.5, gm = F.g;
      if (i.hb) { G = 2.0; gm = 260; } else if (v.der) { G = i.gas ? 2.7 : 6; gm = F.g * (i.gas ? 0.5 : 0.85); } else if (i.gas && f > 120 && Math.abs(v.st) > 0.8) gm *= 1 - 0.58 * F.tras;
      gm *= e.grip || 1; const q = Math.min(Math.abs(l), Math.min(Math.abs(l) * G, gm) * dt);
      l -= Math.sign(l) * q; if (v.der && i.gas && f > 0) f += q * 0.42;                       // derrapar con gas casi no quita velocidad
      if (i.gas && !(v.fuel !== undefined && v.fuel <= 0)) {
        if (f < 0) f = Math.min(0, f + F.fren * dt); else if (f < top) f += F.A * (v.boost > 0 ? 1.7 : 1) * (1 - (f / top) * (f / top)) * dt * (e.terr || 1);
      } else if (!i.fre) f *= Math.exp(-0.55 * dt);
      if (f > top) f += (top - f) * Math.min(1, 1.8 * dt);
      if (i.fre) {
        if (f > 5) { f = Math.max(0, f - F.fren * (e.grip || 1) * dt); v.tRev = 0; }
        else { v.tRev = (v.tRev || 0) + dt; if (v.tRev > 0.14) f = Math.max(-105, f - F.A * 0.9 * dt); }
      }
      if (i.hb && f > 0) f = Math.max(0, f - 120 * dt);
      if (!i.gas && !i.fre && Math.abs(f) < 4) f = 0; if (Math.abs(l) < 1) l = 0;
      v.vx = f * c - l * s; v.vy = f * s + l * c;
      v.fw = f; v.lt = l; v.frena = !!(i.fre && f > 8); v.marcha = f < -4;
      // fuerza de desliz 0..1 para marcas, humo y chirrido
      v.sl = af > 60 ? clamp((Math.abs(l) - 46) / 120, 0, 1) * 0.9 + (i.hb && af > 90 ? 0.25 : 0) + (i.fre && f > 150 ? 0.35 : 0) + (i.gas && f > 0 && f < 45 && F.A > 150 ? 0.3 : 0) : (i.gas && f >= 0 && af < 45 && F.A > 160 ? 0.35 : 0);
      // premio por derrapar bien: empujón al enderezar
      if (v.boost > 0) v.boost -= dt;
      if (v.der && as > 0.24 && f > 100) v.dT = (v.dT || 0) + dt;
      else if (!v.der && v.dT) { if (v.dT > 0.75 && i.gas && !v.dSucio) { v.boost = Math.min(1.3, 0.35 + v.dT * 0.4); if (v === Game.player.inVehicle) C.impulso(v); } v.dT = 0; v.dSucio = false; }
    },

    // desplaza el coche: contra una pared pierde solo la parte del golpe que va hacia ella y resbala con el resto
    mover(v, dt, jugador) {
      const G = Game, R = ficha(v).R, Z = jugador && window.Zonas;
      const bl = (x, y) => G.collidesWorld(x, y, R) || (Z && Zonas.block(v.x, v.y, x, y, R));
      const n = Math.max(1, Math.ceil(hyp(v.vx, v.vy) * dt / 12)), h = dt / n; let gol = 0;
      for (let k = 0; k < n; k++) {
        const nx = v.x + v.vx * h, ny = v.y + v.vy * h;
        if (!bl(nx, ny)) { v.x = nx; v.y = ny; continue; }
        const bx = bl(nx, v.y), by = bl(v.x, ny), sp = hyp(v.vx, v.vy) || 1; let ax = 0, ay = 0;
        if (bx && !by) ax = -Math.sign(v.vx); else if (by && !bx) ay = -Math.sign(v.vy);
        else if (bx && by) { ax = -v.vx / sp; ay = -v.vy / sp; } else if (Math.abs(v.vx) < Math.abs(v.vy)) ax = -Math.sign(v.vx); else ay = -Math.sign(v.vy);
        const vn = -(v.vx * ax + v.vy * ay); if (vn <= 0) break;
        const tx = v.vx + ax * vn, ty = v.vy + ay * vn, roce = 1 - Math.min(0.3, vn / sp * 0.35), reb = vn > 90 ? 0.2 : 0;
        v.vx = tx * roce + ax * vn * reb; v.vy = ty * roce + ay * vn * reb; gol = Math.max(gol, vn);
        const ts = hyp(tx, ty);
        if (ts > 40 && vn < sp * 0.8) { let d = wrapA(Math.atan2(ty, tx) - v.angle); if (Math.abs(d) > Math.PI / 2) d = wrapA(d + Math.PI); v.angle += d * Math.min(1, 7 * h); v.roce = 0.12; }
        if (bl(v.x, v.y)) for (let a = 0; a < 8; a++) { const ex = Math.cos(a * TAU / 8) * 4, ey = Math.sin(a * TAU / 8) * 4; if (!bl(v.x + ex, v.y + ey)) { v.x += ex; v.y += ey; break; } }
      }
      if (gol > 60) v.dSucio = true;
      return gol;
    },

    /* ---------- jugador ---------- */
    jugador(dt, ch) {
      const G = Game, P = G.player, v = P.inVehicle, S = VEHICLES[v.specKey], T = TouchInput, K = G.keys, F = ficha(v);
      const i = this._i || (this._i = {}); let st = T.dx;
      if (K.KeyD || K.ArrowRight) st += 1; if (K.KeyA || K.ArrowLeft) st -= 1;
      i.st = clamp(st, -1, 1); i.gas = !!(K.KeyW || K.ArrowUp || T.buttons.gas); i.fre = !!(K.KeyS || K.ArrowDown || T.buttons.brake); i.hb = (!!K.Space || T.buttons.drift) && !(S.isPolice && T.buttons.drift && !K.Space); i.ayuda = true;
      if (v.boost > 0) i.gas = i.gas || !i.fre;
      const vol = 0.85 + ch.stats.volante * 0.03, terr = G.terrainMul(v.x, v.y), tm = terr < 1 ? Math.max(terr, F.campo) : 1, e = this._e || (this._e = {});
      e.top = vol * tm * (this.carreraMul || 1); e.grip = (1 - 0.32 * G.rainAmt) * (tm < 1 ? 0.75 : 1); e.terr = tm < 1 ? 0.8 : 1;
      this.paso(v, i, dt, e);
      P.steerVisual += (v.st * 0.42 - P.steerVisual) * Math.min(1, dt * 14);
      const gol = this.mover(v, dt, true), sp = hyp(v.vx, v.vy);
      if (gol > 70) { v.hp -= (gol - 40) * 0.038 * (window.Dif ? 0.6 + 0.4 * Dif.e() : 1); v.susp = -Math.min(1, gol / 250); }
      if (gol > 35) G.onCrash(gol);
      if (v.roce > 0) { v.roce -= dt; if (sp > 70 && Math.random() < dt * 40) G.spawnSparks(v.x + (Math.random() - 0.5) * 30, v.y + 6, 2, Math.atan2(-v.vy, -v.vx), 0.6); }
      G.updateDrift(dt, sp, v.lt || 0, i.hb, v);
      this.sonido(v, i, sp / F.top, dt);
      this.efectos(v, dt, tm < 1);
      P.x = v.x; P.y = v.y;
      if (v.hp <= 0) {
        G.spawnExplosion(v.x, v.y); P.inVehicle = null; TouchInput.syncContextMode(false); P.hp -= 25; G.vehicles = G.vehicles.filter(o => o !== v);
        AudioEngine.stopRadio(); showToast('💥 ¡El coche ha reventado! Sales saltando');
      }
    },
    impulso(v) { Game.addPopup(v.x, v.y - 40, '¡IMPULSO!', '#fb923c'); AudioEngine.playOneShot(90, 'sawtooth', 0.35, 0.09, 260); vibe(18); this.lineas = 1; },

    /* ---------- choques entre coches: tres círculos por coche y reparto por masa ---------- */
    fisico(v) { return v === Game.player.inVehicle || v.isPoliceAI || v.rival || !!v.ko; },
    choques() {
      const V = Game.vehicles, me = Game.player.inVehicle;
      for (let i = 0; i < V.length; i++) {
        const a = V[i]; if (!this.fisico(a) || a.z > 14) continue; const A = ficha(a);
        for (let j = 0; j < V.length; j++) {
          const b = V[j]; if (a === b || b.z > 14 || b.gone) continue;
          const dx = b.x - a.x, dy = b.y - a.y, B = ficha(b), al = (A.w + B.w) / 2 + 6; if (dx > al || dx < -al || dy > al || dy < -al) continue;
          if (j < i && this.fisico(b)) continue;
          const r = A.rad + B.rad, ca = Math.cos(a.angle), sa = Math.sin(a.angle), cb = Math.cos(b.angle), sb = Math.sin(b.angle);
          let pen = 0, nx = 0, ny = 0, qx = 0, qy = 0;
          for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) {
            const x1 = a.x + ca * A.hl * p, y1 = a.y + sa * A.hl * p, ex = b.x + cb * B.hl * q - x1, ey = b.y + sb * B.hl * q - y1, d = hyp(ex, ey) || 0.01;
            if (r - d > pen) { pen = r - d; nx = ex / d; ny = ey / d; qx = x1 + nx * A.rad; qy = y1 + ny * A.rad; }
          }
          if (pen > 0) this.golpe(a, b, A, B, nx, ny, pen, qx, qy, me);
        }
      }
    },
    vel(v) { return this.fisico(v) || !v.isCivilTraffic ? [v.vx || 0, v.vy || 0] : [Math.cos(v.angle) * (v.curAiSpeed || 0), Math.sin(v.angle) * (v.curAiSpeed || 0)]; },
    golpe(a, b, A, B, nx, ny, pen, qx, qy, me) {
      const G = Game, ma = A.m, mb = b.fctrl ? 6 : B.m, fa = mb / (ma + mb), fb = 1 - fa, libre = (v, x, y, R) => !G.collidesWorld(x, y, R * 0.8);
      const ax = a.x - nx * pen * fa, ay = a.y - ny * pen * fa, bx = b.x + nx * pen * fb, by = b.y + ny * pen * fb;
      if (libre(a, ax, ay, A.R)) { a.x = ax; a.y = ay; } if (libre(b, bx, by, B.R)) { b.x = bx; b.y = by; }
      const va = this.vel(a), vb = this.vel(b), vr = (va[0] - vb[0]) * nx + (va[1] - vb[1]) * ny; if (vr <= 0) return;
      const J = 1.22 * vr / (1 / ma + 1 / mb), par = (v, F, s) => ((qx - v.x) * ny - (qy - v.y) * nx) * s * J / F.m * 0.00042;
      a.vx = va[0] - nx * J / ma; a.vy = va[1] - ny * J / ma; a.r = clamp((a.r || 0) - par(a, A, 1), -4, 4);
      if (vr > 30 || this.fisico(b)) {
        b.vx = vb[0] + nx * J / mb; b.vy = vb[1] + ny * J / mb; b.r = clamp((b.r || 0) + par(b, B, 1), -4.5, 4.5);
        if (!this.fisico(b)) b.ko = { t: 1.1, civ: !!b.isCivilTraffic, dicho: false };
      }
      if (vr < 45) return;
      const now = G.tick, k = (a.id || '') + (b.id || ''); if (this._gk === k && now - this._gt < 0.25) return; this._gk = k; this._gt = now;
      const dmg = Math.min(46, vr * 0.062), yo = a === me ? a : b === me ? b : null, otro = yo === a ? b : a;
      if (yo) {
        const My = ficha(yo).m, Mo = ficha(otro).m, pol = otro.isPoliceAI;
        otro.hp -= dmg * clamp(My / Mo, 0.55, 2.6); yo.hp -= dmg * (pol ? 0.36 : 0.5) * clamp(Mo / My, 0.35, 1.7) * (window.Dif ? (pol ? Dif.dmg() : 0.6 + 0.4 * Dif.e()) : 1);
        yo.dSucio = true; yo.susp = -Math.min(1, vr / 260); otro.susp = yo.susp;
        G.crashCd = 0; if (vr > 100) G.onCrash(vr); else { AudioEngine.playMelee(); G.spawnSparks(qx, qy, 4, Math.atan2(-ny, -nx), 1.2); }
        if (vr > 170) G.hitstop = Math.max(G.hitstop || 0, 0.045);
        if (this.onToque) this.onToque(yo, otro, vr);
        if (otro.isCivilTraffic && !otro.isPatrol) { otro.panicTimer = 3; if (vr > 90 && Math.random() < 0.5) G.addPopup(otro.x, otro.y - 30, ['¡Animal!', '¡Mi coche!', '¡Pero bueno!', '¡El seguro!', '¡Desgraciao!'][(Math.random() * 5) | 0], '#fde68a'); }
        if (otro.isPoliceAI) otro.emb = null;
      } else { a.hp -= dmg * 0.35; b.hp -= dmg * 0.35; if (G.nearP(qx, qy, 600)) { G.spawnSparks(qx, qy, 6, Math.atan2(-ny, -nx), 1.4); AudioEngine.playMelee(); } }
      for (let h = 0; h < 3; h++) this.humo(qx, qy, 1, 9, 0.5);
    },
    // coche golpeado: patina girando, se para y, si iba conducido, vuelve a su carril
    golpeado(v, dt) {
      const k = v.ko, sp = hyp(v.vx, v.vy);
      if (k.t > 0) {
        const fr = Math.exp(-2.1 * dt); v.vx *= fr; v.vy *= fr; v.r = (v.r || 0) * Math.exp(-2.4 * dt); v.angle += v.r * dt; v.sl = sp > 60 ? 0.6 : 0; v.curAiSpeed = 0;
        this.mover(v, dt, false); this.efectos(v, dt, false);
        if (sp < 16) k.t -= dt * (k.civ ? 1 : 9); return true;
      }
      v.vx = v.vy = v.r = v.sl = 0;
      if (!k.civ) { v.ko = null; return false; }
      const d = wrapA(Math.round(v.angle / (Math.PI / 2)) * Math.PI / 2 - v.angle);
      if (Math.abs(d) > 0.04) { v.angle += clamp(d, -2.2 * dt, 2.2 * dt); return true; }
      v.angle += d; v.ko = null; v.curAiSpeed = 0; return false;
    },

    /* ---------- vista de la policía ---------- */
    linea(x0, y0, x1, y1, r) { const n = Math.ceil(hyp(x1 - x0, y1 - y0) / 34); for (let i = 1; i < n; i++) if (Game.collidesWorld(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r)) return false; return true; },
    vigila(dt) {
      const G = Game, P = G.player, q = P.inVehicle || P;
      if (P.calenton < 1) { this.visto = false; this.sinVer = 9; this.last = null; this.lastV = P.inVehicle || this.lastV; return; }
      this.sinVer += dt; this.tVer -= dt;
      if (this.tVer <= 0) {
        this.tVer = 0.15; const R = (window.Dif ? Dif.copR() : 520) + 60;
        this.visto = (typeof Heli !== 'undefined' && Heli.on && hyp(Heli.sx - q.x, Heli.sy - q.y) < 170) || G.vehicles.some(c => c.isPoliceAI && !c.ko && hyp(c.x - q.x, c.y - q.y) < R && this.linea(c.x, c.y, q.x, q.y, 3)) ||
          G.peds.some(p => p.role === 'police' && p.hp > 0 && hyp(p.x - q.x, p.y - q.y) < 260 && this.linea(p.x, p.y, q.x, q.y, 2));
      }
      if (this.visto || !this.last) { this.sinVer = 0; const L = this.last || (this.last = {}); L.x = q.x; L.y = q.y; L.vx = q.vx || 0; L.vy = q.vy || 0; }
      // cambiar de coche sin que te vean
      const v = P.inVehicle;
      if (v && this.lastV && v !== this.lastV && this.sinVer > 1 && !v.usado) { G.addCalenton(-1.3); G.notify('🚗', 'Coche nuevo sin que te vean: la descripción ya no les sirve', 'info'); }
      if (v) { v.usado = true; this.lastV = v; }
    },
    cerca() { return this.sinVer < 1.4; },                                  // ¿te tienen controlado? (si no, el calentón baja)
    escondido() { const P = Game.player, q = P.inVehicle || P; return this.sinVer > 2 && hyp(q.vx || 0, q.vy || 0) < 12; },

    /* ---------- conductor automático (policía y rivales) ---------- */
    // siguiente punto de paso por la cuadrícula de calles hacia (tx,ty)
    ruta(v, tx, ty) {
      const G = Game, K = TILE_SIZE, X = G.roadTileCols, Y = G.roadTileRows, c = i => i * K + K / 2;
      const seg = (x, y) => {   // cruces a los lados de un punto de la calle más cercana
        let ci = X[0], ri = Y[0]; X.forEach(q => { if (Math.abs(c(q) - x) < Math.abs(c(ci) - x)) ci = q; }); Y.forEach(q => { if (Math.abs(c(q) - y) < Math.abs(c(ri) - y)) ri = q; });
        if (Math.abs(c(ci) - x) < Math.abs(c(ri) - y)) { const a = Y.filter(q => c(q) <= y).pop(), b = Y.find(q => c(q) > y); return { k: 'c' + ci + '_' + a, n: [a, b].filter(q => q !== undefined).map(q => [c(ci), c(q)]) }; }
        const a = X.filter(q => c(q) <= x).pop(), b = X.find(q => c(q) > x); return { k: 'r' + ri + '_' + a, n: [a, b].filter(q => q !== undefined).map(q => [c(q), c(ri)]) };
      };
      const s = seg(v.x, v.y), g = seg(tx, ty); if (s.k === g.k) return [tx, ty];
      let best = null, bd = 1e9; const ca = Math.cos(v.angle), sa = Math.sin(v.angle);
      s.n.forEach(n => g.n.forEach(m => { const d0 = hyp(n[0] - v.x, n[1] - v.y), at = d0 > 60 && (n[0] - v.x) * ca + (n[1] - v.y) * sa < 0 ? 170 : 0, d = d0 + Math.abs(n[0] - m[0]) + Math.abs(n[1] - m[1]) + hyp(m[0] - tx, m[1] - ty) + at; if (d < bd) { bd = d; best = [n, m]; } }));
      let [n, m] = best; if (hyp(n[0] - v.x, n[1] - v.y) > 74) return n;
      if (n[0] === m[0] && n[1] === m[1]) return [tx, ty];
      const ix = X.findIndex(q => c(q) === n[0]), iy = Y.findIndex(q => c(q) === n[1]), px = m[0] !== n[0] && (m[1] === n[1] || Math.abs(ca) > Math.abs(sa));
      return px ? [c(X[ix + (m[0] > n[0] ? 1 : -1)]), n[1]] : [n[0], c(Y[iy + (m[1] > n[1] ? 1 : -1)])];
    },
    // conduce hacia (tx,ty). o = { top, prox: velocidad deseada al llegar, terr }
    conducir(v, tx, ty, dt, o) {
      const G = Game, i = v._i || (v._i = {}), f = v.fw || 0, sp = hyp(v.vx, v.vy), d = hyp(tx - v.x, ty - v.y), F = ficha(v);
      let da = wrapA(Math.atan2(ty - v.y, tx - v.x) - wrapA(v.angle)), av = 0;
      const mira = 46 + sp * 0.24, ob = (a, r) => G.collidesWorld(v.x + Math.cos(v.angle + a) * r, v.y + Math.sin(v.angle + a) * r, 15);
      v.tOb = (v.tOb || 0) - dt; if (v.tOb <= 0) { v.tOb = 0.06; const L = ob(-0.42, mira), D = ob(0.42, mira), M = ob(0, mira); v.av = L && !D ? 0.8 : D && !L ? -0.8 : M ? (da > 0 ? 1 : -1) : 0; v.mur = M; }
      av = v.av || 0; let coche = false; const ca = Math.cos(v.angle), sa = Math.sin(v.angle);
      for (let j = 0; j < G.vehicles.length; j++) {
        const b = G.vehicles[j]; if (b === v || b === o.presa) continue; const dx = b.x - v.x, dy = b.y - v.y; if (dx > 170 || dx < -170 || dy > 170 || dy < -170) continue;
        const al = dx * ca + dy * sa, la = -dx * sa + dy * ca; if (al > 8 && al < 50 + sp * 0.4 && Math.abs(la) < 32) { av += (la > 0 ? -1 : 1) * 0.55; coche = al < 60; }
      }
      i.st = clamp(da * 2.4 + av, -1, 1);
      let vt = F.top; const ad = Math.abs(da); if (ad > 0.35) vt = Math.max(75, 250 - ad * 150); if (v.mur) vt = Math.min(vt, 130); if (coche) vt = Math.min(vt, 90);
      if (o.prox !== undefined && f > o.prox) { const df = (f * f - o.prox * o.prox) / (2 * F.fren * 0.8); if (d < df + 34) vt = Math.min(vt, o.prox); }
      i.gas = f < vt; i.fre = f > vt + 22; i.hb = ad > 0.75 && f > 165; i.ayuda = false;
      // atascado: marcha atrás girando al revés
      v.tAt = sp < 18 && v.atras <= 0 ? (v.tAt || 0) + dt : 0; v.atras = (v.atras || 0) - dt; if (v.tAt > 0.7) { v.tAt = 0; v.atras = 0.9; v.nAt = (v.nAt || 0) + 1; }
      if (v.atras > 0) { i.gas = false; i.fre = true; i.hb = false; i.st = -i.st || 0.6; v.tRev = 1; } else if (sp > 90) v.nAt = 0;
      this.paso(v, i, dt, { top: o.top || 1, grip: 1 - 0.25 * G.rainAmt, terr: 1 });
      const gol = this.mover(v, dt, false); if (gol > 90) { v.hp -= gol * 0.03; v.susp = -0.6; if (G.nearP(v.x, v.y, 500)) { G.spawnSparks(v.x + ca * 22, v.y + sa * 22, 7, v.angle + Math.PI, 1.3); AudioEngine.playCrash(gol / 700); } }
      if (v.roce > 0) v.roce -= dt; this.efectos(v, dt, false);
    },

    /* ---------- policía ----------
       caza: te sigue · corta: se adelanta al cruce hacia el que vas y se cruza · embiste: avisa (0,7 s) y se lanza */
    policia(v, dt, px, py, zona) {
      const G = Game, P = G.player, pv = P.inVehicle, S = VEHICLES[v.specKey], D = window.Dif;
      v.sirenOn = true; const dP = hyp(px - v.x, py - v.y);
      if (dP > (D ? D.lostD() : 800) || px < -80 || this.sinVer > 5) { v.lostT = (v.lostT || 0) + dt; if (v.lostT > (D ? D.lostT() : 8) + (this.sinVer > 5 ? 5 : 0)) { v.gone = true; return; } } else v.lostT = 0;
      if (zona.id === 'friendly' && Math.random() < dt * 0.35 && dP < 460 && G.neighborBarricades.length < 3) G.neighborBarricades.push({ x: v.x + Math.cos(v.angle) * 60, y: v.y + Math.sin(v.angle) * 60, life: 9 });
      const lento = G.neighborBarricades.some(nb => hyp(nb.x - v.x, nb.y - v.y) < 30) ? 0.4 : 1;
      const baja = (n, hp) => { v.deployedOfficer = true; for (let k = 0; k < n; k++) G.peds.push({ id: 'cop_ped_' + Date.now() + k, role: 'police', charRole: 'police', x: v.x + Math.cos(v.angle + (k ? -1 : 1) * Math.PI / 2) * 28, y: v.y + Math.sin(v.angle + (k ? -1 : 1) * Math.PI / 2) * 28, angle: Math.atan2(py - v.y, px - v.x), walkPhase: 0, hp, maxHp: hp, free: true, moveTimer: 0, shootCd: 0.8 + k * 0.4, strafeDir: k ? -1 : 1, aiState: 'combat' }); };
      if (!pv && dP < 190) { if (!v.deployedOfficer) baja(2, 80); this.paso(v, { st: 0, fre: hyp(v.vx, v.vy) > 12 }, dt, {}); if (hyp(v.vx, v.vy) < 14) v.vx = v.vy = 0; this.mover(v, dt, false); return; }
      if (v.hp < v.maxHp * 0.35 && !v.deployedOfficer && dP < 280) baja(1, 80);
      const niv = Math.min(5, Math.ceil(P.calenton)), F = ficha(v), tope = Math.min(1, (165 + niv * 32) / F.top) * (D ? D.copSpeed() : 1) * lento;
      let tx, ty, prox; const L = this.last || { x: px, y: py, vx: 0, vy: 0 }, ve = this.sinVer < 1.2;
      v.tRol = (v.tRol || 0) - dt;
      if (v.tRol <= 0) { v.tRol = 1.6; const o = G.vehicles.filter(c => c.isPoliceAI && !c.gone).sort((a, b) => hyp(a.x - px, a.y - py) - hyp(b.x - px, b.y - py)), i = o.indexOf(v); v.rol = pv && niv >= 3 && i > 0 && i % 2 && dP < 700 ? 'corta' : 'caza'; }
      if (v.emb) {      // embestida
        const E = v.emb; E.t += dt;
        if (E.t < 0.7) { tx = px; ty = py; } else { v.boost = 0.1; tx = px + (pv ? pv.vx * 0.2 : 0); ty = py + (pv ? pv.vy * 0.2 : 0); }
        if (E.t > 1.8 || dP > 380) { v.emb = null; v.embCd = 5 + Math.random() * 3; }
      } else {
        v.embCd = (v.embCd === undefined ? 3 : v.embCd) - dt;
        if (ve) {
          const a = Math.min(0.55, dP / 600); tx = px + L.vx * a; ty = py + L.vy * a;
          if (v.rol === 'corta' && hyp(L.vx, L.vy) > 90) { const K = TILE_SIZE, h = Math.abs(L.vx) > Math.abs(L.vy), X = h ? G.roadTileCols : G.roadTileRows, s = Math.sign(h ? L.vx : L.vy), p = h ? px : py, c = X.map(q => q * K + K / 2).filter(q => (q - p) * s > 200).sort((m, n) => (m - n) * s)[0]; if (c !== undefined) { if (h) { tx = c; ty = py; } else { tx = px; ty = c; } prox = 40; } }
          else if (niv >= 3 && pv && v.embCd <= 0 && dP < 300 && dP > 90 && this.linea(v.x, v.y, px, py, 10)) { v.emb = { t: 0 }; AudioEngine.playOneShot(740, 'square', 0.16, 0.06, 980); }
        } else {        // te ha perdido: va a donde te vio y luego busca por los cruces cercanos
          if (!v.bus || v.busL !== L.x + L.y) { v.bus = [L.x + L.vx * 0.8, L.y + L.vy * 0.8]; v.busL = L.x + L.y; }
          if (hyp(v.bus[0] - v.x, v.bus[1] - v.y) < 90 || v.nAt > 1) { const K = TILE_SIZE, N = []; G.roadTileCols.forEach(c => G.roadTileRows.forEach(r => { const x = c * K + 48, y = r * K + 48, d = hyp(x - L.x, y - L.y); if (d < 720 && hyp(x - v.x, y - v.y) > 100) N.push([x, y]); })); if (N.length) v.bus = N[(Math.random() * N.length) | 0]; v.nAt = 0; }
          [tx, ty] = v.bus;
        }
      }
      v.tRu = (v.tRu || 0) - dt; const dT = hyp(tx - v.x, ty - v.y);
      if (v.tRu <= 0) { v.tRu = 0.16; v.dir = dT < 560 && this.linea(v.x, v.y, tx, ty, 16); v.pt = v.dir ? null : this.ruta(v, tx, ty); }
      if (v.pt && !v.dir) { tx = v.pt[0]; ty = v.pt[1]; prox = 175; }
      this.conducir(v, tx, ty, dt, { top: tope * (ve ? 1 : 0.7), prox, presa: pv });
      if (v.nAt > 3 && dP > 520) { const sp = G.roadSpawnPoint(px, py, 520, 760); if (sp) { v.x = sp.x; v.y = sp.y; v.angle = sp.angle; v.vx = v.vy = 0; } v.nAt = 0; }
    },

    /* ---------- cámara: se adelanta y se abre con la velocidad, sin pasarse de la pantalla ---------- */
    camara(dt, G) {
      const v = G.player.inVehicle, W = G.canvas.width, H = G.canvas.height, sp = hyp(v.vx, v.vy), k = clamp((sp - 40) / 260, 0, 1), cam = G.camera, bajo = Math.min(W, H) < 520;
      let z = (bajo ? 0.92 : 1.0) - (bajo ? 0.24 : 0.2) * k * k * (3 - 2 * k); if (v.boost > 0) z -= 0.03; if (v.z > 0) z += 0.05;
      const mx = W * 0.27 / cam.zoom, my = H * 0.25 / cam.zoom, t = 1 - Math.exp(-3.4 * dt), L = this.lead;
      L.x += (clamp(v.vx * 0.62, -mx, mx) - L.x) * t; L.y += (clamp(v.vy * 0.62, -my, my) - L.y) * t;
      const q = 1 - Math.exp(-11 * dt); cam.x += (v.x + L.x - cam.x) * q; cam.y += (v.y + L.y - cam.y) * q; return z;
    },

    /* ---------- marcas de rueda y humo ---------- */
    M: null, mi: 0, H: [], spr: {},
    efectos(v, dt, tierra) {
      const cam = Game.camera; if (Math.abs(v.x - cam.x) > 900 || Math.abs(v.y - cam.y) > 700) { v.mk = null; return; }
      const F = ficha(v), sp = hyp(v.vx, v.vy), S = v.z > 0 ? 0 : tierra && sp > 50 ? Math.max(0.5, v.sl || 0) : v.sl || 0;
      // balanceo: la carrocería se inclina hacia fuera y cabecea
      const bl = clamp((v.r || 0) * (v.fw || 0) / 900, -0.6, 0.6) * F.bal, ac = clamp(((v.fw || 0) - (v._pf || 0)) / Math.max(dt, 0.004) / 700, -1, 1) * F.bal; v._pf = v.fw || 0;
      v.bl = (v.bl || 0) + (bl - (v.bl || 0)) * Math.min(1, dt * 8); v.cab = (v.cab || 0) + (ac - (v.cab || 0)) * Math.min(1, dt * 7);
      if (v.susp) { v.susp *= Math.exp(-6 * dt); if (Math.abs(v.susp) < 0.02) v.susp = 0; }
      if (S > 0.12) {
        const M = this.M || (this.M = []), c = Math.cos(v.angle), s = Math.sin(v.angle), L = -F.w * 0.34 * VIS, a = F.h * 0.33 * VIS, pt = [];
        for (let q = F.moto ? 0 : -1; q < 2; q += 2) pt.push(v.x + c * L - s * a * q, v.y + (s * L + c * a * q) * KY);
        if (v.mk && hyp(pt[0] - v.mk[0], pt[1] - v.mk[1]) > 7) {
          if (hyp(pt[0] - v.mk[0], pt[1] - v.mk[1]) < 60) for (let q = 0; q < pt.length; q += 2) { M[this.mi] = [v.mk[q], v.mk[q + 1], pt[q], pt[q + 1], Math.min(1, S), Game.tick, tierra ? 1 : 0, F.m > 1.8 ? 7 : F.moto ? 3 : 5]; this.mi = (this.mi + 1) % 520; }
          v.mk = pt;
        } else if (!v.mk) v.mk = pt;
        if (Math.random() < dt * (tierra ? 26 : 30) * S) { const q = pt.length > 2 && Math.random() < 0.5 ? 2 : 0; this.humo(pt[q], pt[q + 1], tierra ? 2 : 0, 10 + 8 * S, 0.55 + S * 0.5, v.vx * 0.12, v.vy * 0.12); }
      } else v.mk = null;
      if (Game.rainAmt > 0.3 && sp > 110 && Math.random() < dt * 22) this.humo(v.x - Math.cos(v.angle) * F.w * 0.7, v.y - Math.sin(v.angle) * F.w * 0.4, 3, 9, 0.4, -v.vx * 0.05, -v.vy * 0.05);
      if (v.boost > 0 && v === Game.player.inVehicle) { const c = Math.cos(v.angle), s = Math.sin(v.angle); Game.particles.push({ x: v.x - c * F.w * 0.8, y: v.y - s * F.w * 0.42 - 6, vx: v.vx * 0.5 - c * 60, vy: v.vy * 0.5 - s * 60, life: 0.22, color: 'rgba(255,150,50,0.9)', size: 26, glow: true }); }
    },
    COL: ['226,226,230', '150,150,155', '176,140,96', '196,214,232'],
    humo(x, y, c, r, life, vx, vy) { if (this.H.length > 110) this.H.shift(); this.H.push({ x, y, c, r, l: life, m: life, vx: (vx || 0) + (Math.random() - 0.5) * 22, vy: (vy || 0) + (Math.random() - 0.5) * 16 - 8 }); },
    sprHumo(c) { let s = this.spr[c]; if (s) return s; s = this.spr[c] = document.createElement('canvas'); s.width = s.height = 64; const g = s.getContext('2d'), q = g.createRadialGradient(32, 32, 2, 32, 32, 31), k = this.COL[c]; q.addColorStop(0, `rgba(${k},.55)`); q.addColorStop(0.55, `rgba(${k},.24)`); q.addColorStop(1, `rgba(${k},0)`); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return s; },
    suelo(ctx) {     // marcas, agrupadas por tono para dibujar en pocos trazos
      const M = this.M, G = Game; if (M && M.length) {
        const cam = G.camera, hw = G.canvas.width / 2 / cam.zoom + 40, hh = G.canvas.height / 2 / cam.zoom + 40, B = {};
        for (let i = 0; i < M.length; i++) { const m = M[i], ed = G.tick - m[5]; if (ed > 22 || ed < 0 || Math.abs(m[0] - cam.x) > hw || Math.abs(m[1] - cam.y) > hh) continue; const al = Math.ceil(m[4] * Math.min(1, (22 - ed) / 8) * 4); if (al < 1) continue; const k = al + m[6] * 10 + m[7] * 100; (B[k] || (B[k] = [])).push(m); }
        ctx.save(); ctx.lineCap = 'round';
        for (const k in B) { const w = Math.floor(k / 100), t = Math.floor(k / 10) % 10, al = k % 10; ctx.strokeStyle = t ? `rgba(58,40,24,${al * 0.09})` : `rgba(9,9,11,${al * 0.17})`; ctx.lineWidth = w; ctx.beginPath(); B[k].forEach(m => { ctx.moveTo(m[0], m[1]); ctx.lineTo(m[2], m[3]); }); ctx.stroke(); }
        ctx.restore();
      }
      if (this.last && this.sinVer > 1.4 && G.player.calenton >= 1) {        // último sitio donde te vieron
        const L = this.last, p = (G.tick * 0.8) % 1; ctx.save(); ctx.strokeStyle = `rgba(96,165,250,${0.7 * (1 - p)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(L.x, L.y, 30 + p * 46, (30 + p * 46) * 0.6, 0, 0, TAU); ctx.stroke(); ctx.fillStyle = 'rgba(147,197,253,.9)'; ctx.font = 'bold 24px "Chakra Petch", sans-serif'; ctx.textAlign = 'center'; ctx.fillText('?', L.x, L.y + 8); ctx.restore();
      }
    },
    aire(ctx) {      // humo y avisos por encima de los coches
      const G = Game; if (this.H.length) { ctx.save(); ctx.imageSmoothingEnabled = true; this.H.forEach(h => { const k = h.l / h.m, r = h.r * (1 + (1 - k) * 2.1); ctx.globalAlpha = Math.min(1, k * 1.5); ctx.drawImage(this.sprHumo(h.c), h.x - r, h.y - r, r * 2, r * 2); }); ctx.restore(); ctx.imageSmoothingEnabled = false; }
      G.vehicles.forEach(v => { if (!v.emb || v.emb.t > 0.75) return; const on = Math.floor(v.emb.t * 12) % 2; ctx.save(); ctx.font = 'bold 34px "Chakra Petch", sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 6; ctx.strokeStyle = '#1c0a0a'; ctx.fillStyle = on ? '#fff' : '#ef4444'; ctx.strokeText('!', v.x, v.y - 44); ctx.fillText('!', v.x, v.y - 44); ctx.restore(); });
    },
    pantalla(ctx, w, h) {
      const G = Game, v = G.player.inVehicle; if (!v) return; const F = ficha(v), sp = hyp(v.vx, v.vy), k = clamp((sp / F.top - 0.86) * 5, 0, 1) * 0.5 + (v.boost > 0 ? 0.6 : 0);
      this.lineas += (k - this.lineas) * 0.12;
      if (this.lineas > 0.05) {   // líneas de velocidad, solo en los bordes
        ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(Math.atan2(v.vy, v.vx)); ctx.strokeStyle = `rgba(255,244,214,${0.2 * this.lineas})`; ctx.lineWidth = 2; ctx.beginPath(); const R = hyp(w, h) / 2;
        for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1, y = s * Math.min(w, h) * (0.34 + ((i * 37) % 17) / 90), x = R - ((G.tick * 1500 + i * 263) % (2 * R)); ctx.moveTo(x, y); ctx.lineTo(x + 60 + (i * 29) % 70, y); } ctx.stroke(); ctx.restore();
      }
    },

    /* ---------- motor, neumáticos y aire: nodos fijos, solo cambian parámetros ---------- */
    TONO: { coche: [40, 118, 1], bravo: [44, 150, 1.25], chico: [54, 150, 0.8], gordo: [28, 74, 1.3], moto: [78, 300, 0.75] }, REL: [0, 0.2, 0.4, 0.64, 1.02],
    nodos() {
      const A = AudioEngine; if (this.S || !A.ctx) return this.S; const X = A.ctx, o = (t, d) => { const q = X.createOscillator(); q.type = t; q.detune.value = d; return q; }, g = v => { const q = X.createGain(); q.gain.value = v; return q; };
      const S = this.S = {}; S.a = o('sawtooth', 0); S.b = o('square', 9); S.f = X.createBiquadFilter(); S.f.type = 'lowpass'; S.f.Q.value = 2; S.g = g(0.0001); const gb = g(0.45); S.a.connect(S.f); S.b.connect(gb); gb.connect(S.f); S.f.connect(S.g); S.g.connect(A.master); S.a.start(); S.b.start();
      const n = X.sampleRate, B = X.createBuffer(1, n, n), D = B.getChannelData(0); for (let i = 0; i < n; i++) D[i] = Math.random() * 2 - 1;
      const ru = (t, fr, q) => { const s = X.createBufferSource(); s.buffer = B; s.loop = true; const f = X.createBiquadFilter(); f.type = t; f.frequency.value = fr; f.Q.value = q; const k = g(0.0001); s.connect(f); f.connect(k); k.connect(A.master); s.start(); return [k, f]; };
      [S.chi, S.chf] = ru('bandpass', 1150, 7); [S.aire] = ru('lowpass', 520, 0.5); [S.roce] = ru('bandpass', 2600, 1.2); return S;
    },
    calla() { const S = this.S, A = AudioEngine; if (!S || S.mudo) return; S.mudo = true; const t = A.ctx.currentTime;[S.g, S.chi, S.aire, S.roce].forEach(n => n.gain.setTargetAtTime(0.0001, t, 0.06)); },
    sonido(v, i, rel, dt) {
      let m = this.mar || 0; const R = this.REL; if (rel > R[m + 1] && m < 3) { m++; this.camb = 0.14; } else if (m > 0 && rel < R[m] - 0.05) m--; this.mar = m; if (this.camb > 0) this.camb -= dt;
      let rp = clamp((rel - R[m] * 0.72) / (R[m + 1] - R[m] * 0.72), 0.08, 1); if (this.camb > 0) rp *= 0.6; if (v.sl > 0.3 && i.gas) rp = Math.min(1, rp + 0.2); this.rpm = (this.rpm || 0) + (rp - (this.rpm || 0)) * Math.min(1, dt * 14);
      const A = AudioEngine; if (!A.enabled || !A.ctx) return this.calla(); const S = this.nodos(), T = this.TONO[ficha(v).snd], t = A.ctx.currentTime, fr = T[0] + (T[1] - T[0]) * this.rpm; S.mudo = false;
      S.a.frequency.setTargetAtTime(fr, t, 0.03); S.b.frequency.setTargetAtTime(fr / 2, t, 0.03); S.f.frequency.setTargetAtTime(170 + 620 * this.rpm * (i.gas ? 1 : 0.5) * T[2], t, 0.05); S.g.gain.setTargetAtTime((i.gas ? 0.052 : 0.03) * (0.7 + this.rpm * 0.4), t, 0.05);
      const sl = v.z > 0 ? 0 : clamp(v.sl || 0, 0, 1) * (1 - 0.6 * Game.rainAmt); S.chi.gain.setTargetAtTime(sl > 0.2 ? sl * 0.13 : 0.0001, t, 0.05); S.chf.frequency.setTargetAtTime(900 + sl * 420 + rel * 200, t, 0.08);
      S.aire.gain.setTargetAtTime(clamp(rel, 0, 1) * clamp(rel, 0, 1) * 0.05 + 0.0001, t, 0.1); S.roce.gain.setTargetAtTime(v.roce > 0 ? 0.07 : 0.0001, t, 0.03);
    },

    /* ---------- saltos ---------- */
    rampas: [], G_: 430,
    // antes de un cruce, en el sentido de la calle: se salta por encima del tráfico que cruza
    creaRampas() { const Q = Math.PI / 2; this.rampas = [[1560, 646, 0], [1680, 790, -Q], [720, 470, Q], [880, 1562, Math.PI], [1680, 1760, -Q], [1060, 3046, 0]].map(([x, y, a]) => ({ x, y, a })); },
    vuelo(v, dt) {
      if (v.z > 0 || v.vz) {
        v.vz -= this.G_ * dt; v.z += v.vz * dt; v.aire = (v.aire || 0) + dt;
        if (v.z <= 0) {
          v.z = 0; v.vz = 0; v.susp = -1; for (let i = 0; i < 9; i++) this.humo(v.x + (Math.random() - 0.5) * 50, v.y + (Math.random() - 0.5) * 24, 2, 14, 0.7);
          if (v === Game.player.inVehicle) { const G = Game, d = Math.round(hyp(v.x - v.sx, v.y - v.sy) / 8); G.camera.shake = Math.max(G.camera.shake, 9); AudioEngine.playCrash(0.35); vibe(50); if (v.aire > 0.45) { G.stat('saltos'); G.addScore(Math.round(d * 4 / 5) * 5, `SALTO DE ${d} m`, '#4ade80'); } } v.aire = 0;
        } return;
      }
      if ((v.fw || 0) < 140) return;
      for (const r of this.rampas) { const dx = v.x - r.x, dy = v.y - r.y; if (dx > 40 || dx < -40 || dy > 40 || dy < -40) continue; const c = Math.cos(r.a), s = Math.sin(r.a); if (Math.abs(dx * c + dy * s) < 24 && Math.abs(-dx * s + dy * c) < 30 && Math.cos(v.angle - r.a) > 0.8) { v.vz = 70 + v.fw * 0.5; v.z = 1; v.sx = v.x; v.sy = v.y; v.aire = 0; if (v === Game.player.inVehicle) AudioEngine.playOneShot(120, 'triangle', 0.3, 0.1, 320); break; } }
    },
    dibujaRampas(ctx) {
      const G = Game, cam = G.camera, hw = G.canvas.width / 2 / cam.zoom + 80, hh = G.canvas.height / 2 / cam.zoom + 80;
      this.rampas.forEach(r => {
        if (Math.abs(r.x - cam.x) > hw || Math.abs(r.y - cam.y) > hh) return; const c = Math.cos(r.a), s = Math.sin(r.a), w = 34, h = 25, al = 20;
        const P = (u, q, z) => [r.x + c * w * u - s * h * q, r.y + s * w * u + c * h * q - al * (z === undefined ? (u + 1) / 2 : z)], pol = (col, ...p) => { ctx.fillStyle = col; ctx.beginPath(); p.forEach((k, i) => i ? ctx.lineTo(k[0], k[1]) : ctx.moveTo(k[0], k[1])); ctx.closePath(); ctx.fill(); };
        pol('rgba(0,0,0,.35)', P(-1.1, -1.15, 0), P(1.15, -1.15, 0), P(1.15, 1.2, 0), P(-1.1, 1.2, 0));
        pol('#3f2a16', P(1, -1), P(1, 1), P(1, 1, 0), P(1, -1, 0)); [-1, 1].forEach(q => pol('#5b3d20', P(-1, q), P(1, q), P(1, q, 0)));
        for (let i = 0; i < 6; i++) { const u0 = -1 + i / 3, u1 = u0 + 0.29; pol(i % 2 ? '#a9773f' : '#b98549', P(u0, -1), P(u1, -1), P(u1, 1), P(u0, 1)); }
        ctx.globalAlpha = 0.85; for (let i = 0; i < 2; i++) { const u = -0.8 + ((i / 2 + G.tick * 0.7) % 1) * 1.3; pol('#fbbf24', P(u, -0.5), P(u + 0.35, 0), P(u, 0.5), P(u + 0.12, 0)); } ctx.globalAlpha = 1;
      });
    },

    // por fotograma, después de mover los vehículos
    tick(dt) {
      const V = Game.vehicles; for (let i = 0; i < V.length; i++) if (this.fisico(V[i])) this.vuelo(V[i], dt);
      this.choques(); this.vigila(dt);
      const H = this.H; for (let i = H.length - 1; i >= 0; i--) { const h = H[i]; h.l -= dt; if (h.l <= 0) { H.splice(i, 1); continue; } h.x += h.vx * dt; h.y += h.vy * dt; h.vx *= 0.97; h.vy *= 0.97; }
      if (!Game.player.inVehicle) this.calla();
    }
  };
  window.Conduccion = C;

  const w = (o, k, fn) => { const f = o[k]; o[k] = function (...a) { return fn.call(this, f, ...a); }; };
  w(V5, 'renderGround', function (o, ctx) { o.call(this, ctx); C.suelo(ctx); C.dibujaRampas(ctx); });
  w(V5, 'renderWorld', function (o, ctx) { C.aire(ctx); return o.call(this, ctx); });
  w(V5, 'renderScreen', function (o, ctx, a, b, sx, sy) { C.pantalla(ctx, a, b); return o.call(this, ctx, a, b, sx, sy); });
  w(Game, 'init', function (o, ...a) { const r = o.apply(this, a); C.creaRampas(); C.M = null; C.mi = 0; C.H = []; C.last = null; C.lastV = null; return r; });
})();
