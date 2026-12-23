    const V5I_SRC = {"bus": "assets/v5/bus.webp", "tram": "assets/v5/tram.webp", "metro": "assets/v5/metro.webp"};
    /* ===================== V5: LUZ, GOLPE, CINE, CIUDAD VIVA, RUMBA ===================== */
    const V5I = { ok(k) { const i = this[k]; return !!(i && i.complete && i.naturalWidth); } };
    lazyImages(V5I, V5I_SRC);
    V5I.bus.lw = 104; V5I.bus.lh = 32;
    VEHICLES.bus = { name: 'Autobús TMB', sprite: 'bus', w: 104, h: 32, accel: 150, maxSpeed: 225, turn: 1.7, grip: 0.9, driftGrip: 0.95, maxHp: 420, isGangCar: false, isCivilian: true, isPolice: false };
    SELL_VALUES.bus = 1300;
    const v5clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const v5fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    const v5pos = () => { const P = Game.player, v = P.inVehicle; return v ? { x: v.x, y: v.y } : { x: P.x, y: P.y }; };

    /* ---------- LUX: mapa de luz con sombras, sirenas, rayos y asfalto mojado ---------- */
    const Lux = {
      q: 2, L: null, T: null, bolt: 0, boltCd: 10, names: ['CLÁSICA', 'BAJA', 'ALTA'],
      cycle() { this.q = (this.q + 1) % 3; this.sync(); showToast('💡 Iluminación: ' + this.names[this.q]); try { localStorage.setItem('barna84_lux', this.q); } catch (e) {} },
      sync() { const b = document.getElementById('btnLux'); if (b) b.textContent = '💡 ' + this.names[this.q]; },
      amb(eff, rain) {
        const day = [255, 255, 255], sun = [238, 172, 132], night = [30, 36, 72];
        const a = eff < 0.5 ? day : sun, b = eff < 0.5 ? sun : night, t = eff < 0.5 ? eff / 0.5 : (eff - 0.5) / 0.5;
        let c = [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t);
        if (rain > 0) c = [c[0] * (1 - 0.2 * rain), c[1] * (1 - 0.15 * rain), c[2] * (1 - 0.06 * rain)];
        if (this.bolt > 0) { const f = this.bolt > 0.27 ? 1 : (this.bolt > 0.2 ? 0.15 : Math.min(0.85, this.bolt / 0.2)); c = c.map((v, i) => v + ([225, 232, 255][i] - v) * f); }
        return c.map(v => Math.round(v));
      },
      rad(g, x, y, r, rgb, a) {
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(0.45, `rgba(${rgb},${a * 0.5})`); gr.addColorStop(1, `rgba(${rgb},0)`);
        g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
      },
      cone(g, x, y, ang, len, half, rgb, a) {
        g.save(); g.translate(x, y); g.rotate(ang);
        const gr = g.createRadialGradient(0, 0, 4, 0, 0, len);
        gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(0.55, `rgba(${rgb},${a * 0.55})`); gr.addColorStop(1, `rgba(${rgb},0)`);
        g.fillStyle = gr; g.beginPath(); g.moveTo(0, -5); g.lineTo(Math.cos(half) * len, -Math.sin(half) * len); g.arc(0, 0, len, -half, half); g.lineTo(0, 5); g.closePath(); g.fill();
        g.restore();
      },
      shadows(g, lx, ly, R, blds) {
        g.fillStyle = '#000';
        for (let i = 0; i < blds.length; i++) {
          const b = blds[i];
          if (lx + R < b.x || lx - R > b.x + b.w || ly + R < b.y || ly - R > b.y + b.h) continue;
          const c = [[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.h], [b.x, b.y + b.h]];
          const f = c.map(p => { const dx = p[0] - lx, dy = p[1] - ly, d = Math.hypot(dx, dy) || 1; return [p[0] + dx / d * R * 1.6, p[1] + dy / d * R * 1.6]; });
          g.beginPath();
          for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; g.moveTo(c[k][0], c[k][1]); g.lineTo(c[j][0], c[j][1]); g.lineTo(f[j][0], f[j][1]); g.lineTo(f[k][0], f[k][1]); g.closePath(); }
          g.rect(b.x, b.y, b.w, b.h); g.fill();
        }
      },
      active(G, v) { return v === G.player.inVehicle || v.isPoliceAI || (v.isCivilTraffic && !v.stopped) || Math.hypot(v.vx || 0, v.vy || 0) > 8; },
      render(G, w, h, sx, sy) {
        if (this.q === 0) return false;
        const eff = Math.min(1, G.darkness + G.rainAmt * 0.2);
        if (eff < 0.03 && this.bolt <= 0) return true;
        const s = this.q === 2 ? 0.5 : 0.34, W = Math.ceil(w * s), H = Math.ceil(h * s);
        if (!this.L) { this.L = document.createElement('canvas'); this.T = document.createElement('canvas'); }
        if (this.L.width !== W || this.L.height !== H) { this.L.width = this.T.width = W; this.L.height = this.T.height = H; }
        const g = this.L.getContext('2d'), tg = this.T.getContext('2d'), cam = G.camera, z = cam.zoom * s;
        const ox = (w / 2 + sx) * s - cam.x * z, oy = (h / 2 + sy) * s - cam.y * z;
        const amb = this.amb(eff, G.rainAmt);
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgb(${amb})`; g.fillRect(0, 0, W, H);
        g.setTransform(z, 0, 0, z, ox, oy); g.globalCompositeOperation = 'lighter';
        const k = v5clamp((eff - 0.08) / 0.5, 0, 1), vw = w / 2 / cam.zoom, vh = h / 2 / cam.zoom;
        const inV = (x, y, m) => Math.abs(x - cam.x) < vw + m && Math.abs(y - cam.y) < vh + m;
        const P = v5pos(), pv = G.player.inVehicle, tk = G.tick;
        const blds = G.buildings.filter(b => inV(b.x + b.w / 2, b.y + b.h / 2, 420 + Math.max(b.w, b.h) / 2));
        if (k > 0) {
          // tejados a la luz de la luna y neones de los locales
          blds.forEach(b => {
            g.fillStyle = `rgba(96,104,140,${0.5 * k})`; g.fillRect(b.x, b.y, b.w, b.h);
            const rgb = hex2rgb(b.neonColor), fl = 0.86 + 0.14 * Math.sin(tk * 9 + b.x);
            this.rad(g, b.x + b.w / 2, b.y + b.h + 8, Math.max(170, b.w * 0.75), rgb, 0.6 * k * fl);
            if (b.doorX !== null) this.rad(g, b.doorX, b.doorY, 80, '255,225,170', 0.6 * k);
          });
          if (!(G.blackout > 0)) G.streetlights.forEach(sl => { if (inV(sl.x, sl.y, 230)) this.rad(g, sl.x, sl.y, 215, '255,186,112', 0.82 * k); });
          G.booths.forEach(bt => { if (bt.ringing && inV(bt.x, bt.y, 100)) this.rad(g, bt.x, bt.y, 90, '90,200,255', (0.45 + 0.3 * Math.sin(tk * 10)) * k); });
          this.rad(g, P.x, P.y, pv ? 120 : 175, '205,210,235', 0.5 * k);
          if (P.x > WORLD_SIZE - 300 || P.x < 100) {
            this.rad(g, P.x, P.y, 520, '120,135,190', 0.42 * k);
            if (P.x > 0) for (let ly = Math.floor((cam.y - vh - 200) / 260) * 260; ly < cam.y + vh + 200; ly += 260) { if (ly < 100 || ly > WORLD_H - 100) continue; this.rad(g, 2604, ly + 60, 200, '255,186,112', 0.78 * k); this.rad(g, 2868, ly + 190, 200, '255,200,140', 0.78 * k); }
          }
          City.stations.forEach(st => { if (inV(st.x, st.y, 160)) { this.rad(g, st.x, st.y, 150, '235,235,225', 0.75 * k); this.rad(g, st.x + 30, st.y - 34, 46, '255,60,50', 0.6 * k); } });
          if (Golpe.spot && Golpe.ph === 0 && inV(Golpe.spot.x, Golpe.spot.y, 120)) this.rad(g, Golpe.spot.x, Golpe.spot.y, 110, '255,200,80', 0.6 * k);
          // coches: luz de posición y faros (con sombras para los más cercanos)
          const act = G.vehicles.filter(v => inV(v.x, v.y, 340) && this.active(G, v)).sort((a, b) => (a === pv ? -1 : b === pv ? 1 : Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y)));
          const nSh = this.q === 2 ? 5 : 1;
          act.forEach((v, i) => {
            const fx = Math.cos(v.angle), fy = Math.sin(v.angle), hw = (VEHICLES[v.specKey] || { w: 56 }).w / 2;
            const lx = v.x + fx * (hw - 4), ly = v.y + fy * (hw - 4), len = v === pv ? 360 : 250;
            this.rad(g, v.x, v.y, 62, '190,190,200', 0.3 * k);
            this.rad(g, v.x - fx * hw, v.y - fy * hw, 46, '255,40,30', 0.55 * k);
            if (i < nSh) {
              tg.setTransform(1, 0, 0, 1, 0, 0); tg.globalCompositeOperation = 'source-over'; tg.clearRect(0, 0, W, H);
              tg.setTransform(z, 0, 0, z, ox, oy);
              this.cone(tg, lx, ly, v.angle, len, 0.36, '255,238,196', 0.98 * k);
              tg.globalCompositeOperation = 'destination-out'; this.shadows(tg, lx, ly, len, blds);
              g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.T, 0, 0); g.restore();
            } else this.cone(g, lx, ly, v.angle, len, 0.36, '255,238,196', 0.8 * k);
          });
          if (City.tram) { const t = City.tram; if (inV(t.x, t.y, 300)) { this.rad(g, t.x, t.y, 95, '255,230,170', 0.7 * k); this.cone(g, t.x, t.y + t.dir * 70, t.dir > 0 ? Math.PI / 2 : -Math.PI / 2, 230, 0.3, '255,240,200', 0.8 * k); } }
          (G.fireZones || []).forEach(fz => { if (inV(fz.x, fz.y, 200)) this.rad(g, fz.x, fz.y, 185, '255,140,50', (0.75 + 0.2 * Math.sin(tk * 23 + fz.x)) * k); });
        }
        // sirenas giratorias: siempre tiñen, de día menos
        G.vehicles.forEach(v => {
          if (!v.sirenOn || !inV(v.x, v.y, 320)) return;
          const a = tk * 7.5 + v.x * 0.01, st = 0.35 + 0.65 * k;
          this.cone(g, v.x, v.y, a, 300, 0.42, '255,30,30', st); this.cone(g, v.x, v.y, a + Math.PI, 300, 0.42, '40,110,255', st);
          this.rad(g, v.x, v.y, 80, Math.floor(tk * 9) % 2 ? '255,40,40' : '60,130,255', 0.5 * st);
        });
        (G.flashLights || []).forEach(f => this.rad(g, f.x, f.y, f.r * 1.8, f.color, Math.min(1, 1.2 * f.life / f.max)));
        if (Heli.on) this.rad(g, Heli.sx, Heli.sy, 150, '235,240,255', 1);
        const ctx = G.ctx;
        ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.imageSmoothingEnabled = true; ctx.drawImage(this.L, 0, 0, W, H, 0, 0, w, h); ctx.restore(); ctx.imageSmoothingEnabled = false;
        // haces visibles y reflejos en el asfalto mojado
        const wet = G.rainAmt * k;
        ctx.save(); ctx.translate(w / 2 + sx, h / 2 + sy); ctx.scale(cam.zoom, cam.zoom); ctx.translate(-cam.x, -cam.y); ctx.globalCompositeOperation = 'lighter';
        if (k > 0.2 && pv) { const hw = VEHICLES[pv.specKey].w / 2; this.cone(ctx, pv.x + Math.cos(pv.angle) * hw, pv.y + Math.sin(pv.angle) * hw, pv.angle, 300, 0.33, '255,240,200', 0.1 * k + 0.07 * wet); }
        if (wet > 0.12) {
          const streak = (x, y, ang, sxk, syk, r, rgb, a) => { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(sxk, syk); this.rad(ctx, 0, 0, r, rgb, a); ctx.restore(); };
          G.vehicles.forEach(v => {
            if (!inV(v.x, v.y, 200) || !this.active(G, v)) return;
            const fx = Math.cos(v.angle), fy = Math.sin(v.angle);
            streak(v.x + fx * 95, v.y + fy * 95, v.angle, 3, 0.55, 34, '255,236,190', 0.3 * wet);
            streak(v.x - fx * 62, v.y - fy * 62, v.angle, 2.2, 0.5, 22, '255,40,30', 0.34 * wet);
            if (v.sirenOn) streak(v.x, v.y + 40, 0, 1, 2.6, 46, Math.floor(tk * 9) % 2 ? '255,40,40' : '60,130,255', 0.3 * wet);
          });
          blds.forEach(b => streak(b.x + b.w / 2, b.y + b.h + 44, 0, 1, 1.9, Math.max(46, b.w * 0.3), hex2rgb(b.neonColor), 0.26 * wet));
        }
        ctx.restore();
        return true;
      },
      frame(dt) {
        const G = Game;
        if (this.bolt > 0) this.bolt -= dt;
        if (G.rainAmt > 0.6 && G.darkness > 0.35) {
          this.boltCd -= dt;
          if (this.boltCd <= 0) { this.boltCd = 9 + Math.random() * 16; this.bolt = 0.36; setTimeout(() => Rumba.thunder(), 350 + Math.random() * 500); }
        }
      }
    };
    try { if (matchMedia('(pointer:coarse)').matches) Lux.q = 1; } catch (e) {}
    try { const lq = localStorage.getItem('barna84_lux'); if (lq !== null) Lux.q = v5clamp(+lq || 0, 0, 2); } catch (e) {}

    /* ---------- HELICÓPTERO con foco a partir de búsqueda 4 ---------- */
    const Heli = {
      on: false, x: 0, y: 0, sx: 0, sy: 0, lost: 0, cd: 0, rot: 0, sndT: 0, leaving: false,
      update(dt) {
        const G = Game, P = v5pos(), heat = G.player.calenton;
        if (this.cd > 0) this.cd -= dt;
        if (!this.on) {
          if (heat >= (Fama.v >= 75 ? 3 : 4) && this.cd <= 0 && P.x > 0 && P.x < WORLD_SIZE) { this.on = true; this.leaving = false; this.x = P.x - 950; this.y = P.y - 500; this.sx = this.x; this.sy = this.y; this.lost = 0; G.triggerPoliceRadio('CÓNDOR-1 A CENTRAL: en el aire, tengo al sospechoso a la vista.'); }
          return;
        }
        this.rot += dt * 26;
        if (!this.leaving && (heat < 3 || this.lost > 7)) { this.leaving = true; if (heat >= 3) G.triggerPoliceRadio('CÓNDOR-1: he perdido contacto visual, vuelvo a base.'); }
        const tx = this.leaving ? this.x + 400 : P.x + Math.cos(G.tick * 0.5) * 70, ty = this.leaving ? this.y - 400 : P.y + Math.sin(G.tick * 0.7) * 50;
        const dx = tx - this.x, dy = ty - this.y, d = Math.hypot(dx, dy) || 1, sp = Math.min(this.leaving ? 320 : 238, d * 1.6);
        this.x += dx / d * sp * dt; this.y += dy / d * sp * dt;
        if (sp > 30) { let da = Math.atan2(dy, dx) - (this.hd || 0); da = Math.atan2(Math.sin(da), Math.cos(da)); this.hd = (this.hd || 0) + da * Math.min(1, dt * 2.5); }
        this.sx += (this.x - this.sx) * Math.min(1, dt * 3); this.sy += (this.y - this.sy) * Math.min(1, dt * 3);
        const dp = Math.hypot(P.x - this.sx, P.y - this.sy);
        if (this.leaving) { if (dp > 1100) { this.on = false; this.cd = 35; } return; }
        if (dp > 480) this.lost += dt; else this.lost = Math.max(0, this.lost - dt * 2);
        if (dp < 150 && G.player.calenton < 5) G.player.calenton = Math.min(5, G.player.calenton + dt * 0.05);
        this.sndT -= dt;
        if (this.sndT <= 0) { this.sndT = 0.085; AudioEngine.playOneShot(52, 'sawtooth', 0.05, v5clamp(0.06 - dp / 14000, 0.008, 0.06), 38); }
      },
      draw(ctx, w, h, sx, sy) {
        if (!this.on) return;
        const G = Game, cam = G.camera;
        ctx.save(); ctx.translate(w / 2 + sx, h / 2 + sy); ctx.scale(cam.zoom, cam.zoom); ctx.translate(-cam.x, -cam.y);
        // cerco del foco
        ctx.globalCompositeOperation = 'lighter';
        const gr = ctx.createRadialGradient(this.sx, this.sy, 60, this.sx, this.sy, 150);
        gr.addColorStop(0, 'rgba(220,230,255,0.10)'); gr.addColorStop(0.85, 'rgba(220,230,255,0.16)'); gr.addColorStop(1, 'rgba(220,230,255,0)');
        ctx.fillStyle = gr; ctx.fillRect(this.sx - 150, this.sy - 150, 300, 300);
        ctx.globalCompositeOperation = 'source-over';
        const hx = this.x + 46, hy = this.y - 86, ang = this.hd || 0;
        ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(this.x + 14, this.y + 18, 34, 13, ang, 0, Math.PI * 2); ctx.fill();
        if (DirVeh.drawHeli(ctx, hx, hy, this.hd || 0, G.tick)) { ctx.restore(); return; }   // pack 22: helicóptero en 8 vistas
        ctx.translate(hx, hy); ctx.rotate(this.hd || 0);
        if (V6I.ok('heli')) { const im = V6I.heli, L = 150, Wd = L * im.naturalHeight / im.naturalWidth; ctx.drawImage(im, -L / 2, -Wd / 2, L, Wd); ctx.fillStyle = Math.floor(G.tick * 4) % 2 ? '#ef4444' : '#450a0a'; ctx.beginPath(); ctx.arc(-L / 2 + 6, 0, 3, 0, Math.PI * 2); ctx.fill(); ctx.translate(L * 0.16, 0); ctx.rotate(this.rot); if (V6I.ok('rotor')) { ctx.globalAlpha = 0.6; ctx.drawImage(V6I.rotor, -78, -78, 156, 156); ctx.rotate(0.39); ctx.globalAlpha = 0.25; ctx.drawImage(V6I.rotor, -78, -78, 156, 156); ctx.globalAlpha = 1; } ctx.fillStyle = 'rgba(200,210,230,0.09)'; ctx.beginPath(); ctx.arc(0, 0, 78, 0, Math.PI * 2); ctx.fill(); ctx.restore(); return; }
        ctx.fillStyle = '#16233f'; ctx.strokeStyle = '#0a0f1c'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, 0, 30, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillRect(-64, -3, 40, 6); ctx.fillRect(-70, -11, 6, 22);
        ctx.fillStyle = '#e5e7eb'; ctx.fillRect(-14, -13, 5, 26); ctx.fillStyle = '#7dd3fc'; ctx.beginPath(); ctx.ellipse(17, 0, 10, 9, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = Math.floor(G.tick * 4) % 2 ? '#ef4444' : '#450a0a'; ctx.beginPath(); ctx.arc(-67, 0, 3, 0, Math.PI * 2); ctx.fill();
        ctx.rotate(this.rot); ctx.strokeStyle = 'rgba(20,20,24,0.75)'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(-58, 0); ctx.lineTo(58, 0); ctx.moveTo(0, -58); ctx.lineTo(0, 58); ctx.stroke();
        ctx.fillStyle = 'rgba(200,210,230,0.10)'; ctx.beginPath(); ctx.arc(0, 0, 58, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    };

    /* ---------- CINE QUINQUI: cámara lenta, VHS y portada de sucesos ---------- */
    const Cine = {
      mode: 0, t: 0, dur: 0, sc: 1, cap: '', cd: 0, bars: 0, open: false, fade: 0, scan: null, shot: null, names: ['CINE', 'CINE+VHS', 'OFF'],
      cycle() { this.mode = (this.mode + 1) % 3; this.sync(); showToast(['🎬 Cámara lenta activada', '📼 Cámara lenta + filtro VHS', '🎬 Efectos de cine desactivados'][this.mode]); try { localStorage.setItem('barna84_cine', this.mode); } catch (e) {} },
      sync() { const b = document.getElementById('btnCine'); if (b) b.textContent = '📼 ' + this.names[this.mode]; },
      slow(d, sc, cap, force) {
        if (this.mode === 2 || (this.cd > 0 && !force)) return;
        this.t = this.dur = d; this.sc = sc; this.cap = cap || ''; this.cd = d + 3;
        AudioEngine.playOneShot(210, 'sine', 0.5, 0.06, 55);
      },
      scale() { if (this.t <= 0) return 1; return this.t > 0.25 ? this.sc : this.sc + (1 - this.sc) * (1 - this.t / 0.25); },
      onRunOver(combo, sp, role) { if (combo >= 2 || sp > 255 || role === 'police' || role === 'rival_lt') this.slow(0.85, 0.28, combo > 1 ? `ATROPELLO ×${combo}` : 'ATROPELLO'); },
      onScore(n, label) { if (n >= 220 && /DERRAPE/.test(label)) this.slow(0.8, 0.35, label); },
      onBoom(x, y) { const P = v5pos(); if (Math.hypot(P.x - x, P.y - y) < 330) this.slow(0.8, 0.3, ''); },
      frame(dt) {
        if (this.cd > 0) this.cd -= dt;
        if (this.fade > 0) this.fade = Math.max(0, this.fade - dt * 1.3);
        if (this.t > 0) { this.t -= dt; this.bars += (1 - this.bars) * Math.min(1, dt * 10); const c = Game.camera; c.zoom += ((Game.player.inVehicle ? 1.12 : 1.25) - c.zoom) * Math.min(1, dt * 5); }
        else this.bars += (0 - this.bars) * Math.min(1, dt * 7);
      },
      snap() {
        try {
          const src = Game.canvas, c = document.createElement('canvas'); c.width = 520; c.height = 300;
          const sw = Math.min(src.width, src.height * 520 / 300) * 0.62, sh = sw * 300 / 520;
          c.getContext('2d').drawImage(src, (src.width - sw) / 2, (src.height - sh) / 2, sw, sh, 0, 0, 520, 300);
          this.shot = c.toDataURL('image/jpeg', 0.72);
        } catch (e) { this.shot = null; }
      },
      draw(ctx, w, h) {
        const G = Game;
        if (this.bars > 0.01) {
          const bh = h * 0.095 * this.bars; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, bh); ctx.fillRect(0, h - bh, w, bh);
          if (this.cap && this.t > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, this.bars * 1.2); ctx.font = `italic bold ${Math.round(Math.max(18, h * 0.045))}px "Chakra Petch", sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = '#ffb703'; ctx.shadowColor = '#000'; ctx.shadowBlur = 8; ctx.fillText(this.cap, w / 2, h - bh * 0.32); ctx.restore(); }
        }
        if (this.mode === 1) {
          if (!this.scan) { const s = document.createElement('canvas'); s.width = 4; s.height = 3; const sg = s.getContext('2d'); sg.fillStyle = 'rgba(0,0,0,0.22)'; sg.fillRect(0, 2, 4, 1); this.scan = ctx.createPattern(s, 'repeat'); }
          ctx.save();
          ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.1; ctx.drawImage(G.canvas, 3, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
          ctx.fillStyle = this.scan; ctx.fillRect(0, 0, w, h);
          const by = ((performance.now() / 1000 * 70) % (h + 260)) - 130;
          ctx.drawImage(G.canvas, 0, by, w, 22, 7, by, w, 22);
          ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(0, by, w, 22);
          for (let i = 0; i < 5; i++) { ctx.fillStyle = `rgba(255,255,255,${0.1 + Math.random() * 0.2})`; ctx.fillRect(Math.random() * w, by + Math.random() * 22, 30 + Math.random() * 90, 1.5); }
          ctx.fillStyle = 'rgba(40,20,60,0.07)'; ctx.fillRect(0, 0, w, h);
          const cl = Math.floor((22 * 3600 + G.clock * 6) % 86400), p2 = (n) => String(n).padStart(2, '0');
          ctx.font = 'bold 17px "Share Tech Mono", monospace'; ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(255,255,255,0.86)'; ctx.shadowColor = 'rgba(80,160,255,0.9)'; ctx.shadowBlur = 6;
          ctx.fillText(`▶ PLAY   SP   12·XII·1984  ${p2(Math.floor(cl / 3600))}:${p2(Math.floor(cl / 60) % 60)}:${p2(cl % 60)}`, 18, h - 22 - h * 0.095 * this.bars);
          ctx.restore();
        }
        if (this.fade > 0) { ctx.fillStyle = `rgba(0,0,0,${Math.min(1, this.fade)})`; ctx.fillRect(0, 0, w, h); }
      },
      portada(d) {
        let el = document.getElementById('portada');
        if (!el) {
          el = document.createElement('div'); el.id = 'portada';
          el.style.cssText = 'position:fixed;inset:0;z-index:400;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,0.82);padding:10px;overflow:auto';
          document.body.appendChild(el);
          const st = document.createElement('style');
          st.textContent = `@keyframes portadaSpin{0%{transform:rotate(-1080deg) scale(0.02);opacity:0}70%{opacity:1}100%{transform:rotate(-1.6deg) scale(1);opacity:1}}
#portada .hoja{width:min(94vw,560px);max-height:96vh;overflow:auto;background:#e9e1cc;color:#17130e;font-family:Georgia,'Times New Roman',serif;padding:14px 18px 16px;box-shadow:0 18px 60px #000,inset 0 0 60px rgba(120,90,40,0.28);animation:portadaSpin 0.95s cubic-bezier(.2,.8,.25,1) both}
#portada .cab{display:flex;justify-content:space-between;font-size:10px;letter-spacing:1px;border-bottom:1px solid #17130e;padding-bottom:3px;text-transform:uppercase}
#portada .mast{font-family:'Chakra Petch',Impact,sans-serif;font-weight:900;font-size:clamp(34px,10vw,58px);line-height:1;text-align:center;letter-spacing:-1px;color:#a3160f;margin:4px 0 2px;text-transform:uppercase}
#portada .sub{text-align:center;font-size:10px;letter-spacing:2px;border-top:3px double #17130e;border-bottom:3px double #17130e;padding:2px 0;text-transform:uppercase}
#portada h1{font-family:Impact,'Chakra Petch',sans-serif;font-size:clamp(24px,7.4vw,40px);line-height:1.02;margin:9px 0 5px;text-transform:uppercase;font-weight:900}
#portada h2{font-size:14px;font-style:italic;margin:0 0 8px;font-weight:normal;line-height:1.25}
#portada .foto{position:relative;border:2px solid #17130e;background:#333;aspect-ratio:520/300;overflow:hidden}
#portada .foto img{width:100%;height:100%;object-fit:cover;filter:grayscale(1) contrast(1.45) brightness(1.15);display:block}
#portada .foto::after{content:'';position:absolute;inset:0;background:radial-gradient(rgba(0,0,0,0.42) 28%,transparent 32%) 0 0/4px 4px;mix-blend-mode:multiply}
#portada .pie{font-size:10px;font-style:italic;margin:3px 0 8px}
#portada .cols{column-count:2;column-gap:14px;font-size:12px;line-height:1.32;text-align:justify}
#portada .cols p{margin:0 0 6px}
#portada .dato{break-inside:avoid;border:2px solid #17130e;padding:5px 7px;font-family:'Share Tech Mono',monospace;font-size:11px;margin-bottom:6px;background:rgba(255,255,255,0.3)}
#portada .dato b{display:block;font-family:Impact,sans-serif;font-size:14px;letter-spacing:1px}`;
          document.head.appendChild(st);
        }
        const foto = d.photo ? `<div class="foto"><img src="${d.photo}"></div><div class="pie">${d.pie}</div>` : '';
        el.innerHTML = `<div class="hoja"><div class="cab"><span>Barcelona, ${d.fecha}</span><span>Año XXXII · Núm. ${1000 + Math.floor(Math.random() * 8000)}</span><span>25 pta</span></div>
<div class="mast">El Suceso</div><div class="sub">Semanario gráfico de la calle · edición de madrugada</div>
<h1>${d.titular}</h1><h2>${d.subtitulo}</h2>${foto}
<div class="cols"><div class="dato"><b>EL PARTE</b>${d.parte.join('<br>')}</div>${d.texto.map(p => `<p>${p}</p>`).join('')}</div>
<div style="text-align:center;margin-top:10px"><button class="btn-84 btn-amber" style="font-size:15px;padding:8px 26px" onclick="Cine.cerrar()">SEGUIR ▶</button></div></div>`;
        el.style.display = 'flex'; this.open = true;
        AudioEngine.playOneShot(880, 'square', 0.05, 0.04); setTimeout(() => AudioEngine.playOneShot(1320, 'square', 0.08, 0.04), 700);
      },
      cerrar() { const el = document.getElementById('portada'); if (el) el.style.display = 'none'; this.open = false; window.focus(); }
    };
    try { const cm = localStorage.getItem('barna84_cine'); if (cm !== null) Cine.mode = v5clamp(+cm || 0, 0, 2); } catch (e) {}

    /* ---------- EL GOLPE DEL FURGÓN BLINDADO ---------- */
    const Golpe = {
      ph: 0, van: null, esc: null, cd: 0, t: 0, hit: false, spot: null, loot: 0, base: null, warnT: 0, openT: 0, HP: 620, STOP: 190, TIME: 200, HOME: { x: 470, y: 545 },
      alias() { const n = Game.getChar().name, m = n.match(/"([^"]+)"/); return m ? m[1] : n; },
      mkVeh(key, x, y, angle, extra) {
        const spec = VEHICLES[key];
        return Object.assign({ id: 'golpe_' + key + '_' + Date.now(), specKey: key, sprite: spec.sprite, x, y, vx: 0, vy: 0, angle, hp: spec.maxHp, maxHp: spec.maxHp, sirenOn: false, isPoliceAI: false, isCivilTraffic: true, repainted: false, hasRadio: false, stuckTimer: 0, unstuckDir: 1, turnCd: 0, honkCd: 0, panicTimer: 0, curAiSpeed: 0 }, extra || {});
      },
      offer() {
        const G = Game;
        if (this.cd > 0) { showToast(`🕶️ "Ahora no, chaval. Vuelve en ${Math.ceil(this.cd)} s, que está la cosa caliente."`); return; }
        const pasa = G.hasItem('pasamontanas'), tal = G.hasItem('taladro');
        openModal('💰 EL GOLPE DEL FURGÓN BLINDADO',
          `<p style="margin:0 0 8px"><b>El Soplón:</b> "Sale un furgón de la Caja con la recaudación de la semana. Va por el barrio, lento y confiado. Lleva escolta."</p>
           <ol style="margin:0 0 8px 18px;padding:0;line-height:1.5"><li>Pilla un coche (cuanto más gordo, mejor) y <b>embiste el furgón</b> hasta pararlo.</li><li>Bájate, líbrate de los vigilantes y <b>revienta la puerta trasera</b>.</li><li>Huye con las sacas al <b>Piso Franco</b> sin la pasma pegada.</li></ol>
           <p style="margin:0;font-size:12px;color:#a8a29e">${pasa ? '✅ Pasamontañas: un nivel menos de búsqueda al empezar.' : '❌ Sin pasamontañas: te reconocerán antes.'}<br>${tal ? '✅ Taladro: la cerradura cede antes.' : '❌ Sin taladro: la cerradura es más dura.'}<br>⏱ Tienes ${this.TIME} s antes de que el furgón llegue al depósito.</p>`,
          `<button class="btn-84 btn-amber" onclick="Golpe.accept()">💰 ME APUNTO</button> <button class="btn-84 btn-blue" onclick="closeModal()">Otro día</button>`);
      },
      accept() {
        closeModal();
        const G = Game, P = v5pos();
        let sp = null; for (let i = 0; i < 6 && !sp; i++) sp = G.roadSpawnPoint(P.x, P.y, 800 - i * 60, 1400);
        if (!sp) { showToast('🕶️ "Hoy no sale el furgón. Vuelve luego."'); return; }
        this.van = this.mkVeh('blindado', sp.x, sp.y, sp.angle, { isGolpe: true, hp: this.HP, maxHp: this.HP });
        const bx = sp.x - Math.cos(sp.angle) * 84, by = sp.y - Math.sin(sp.angle) * 84;
        this.esc = G.collidesWorld(bx, by, 20) ? null : this.mkVeh('zeta', bx, by, sp.angle, { isPatrol: true, isGolpeEsc: true });
        G.vehicles.push(this.van); if (this.esc) G.vehicles.push(this.esc);
        this.ph = 1; this.t = this.TIME; this.hit = false; this.openT = 0; this.lastHp = this.HP;
        this.base = { atr: G.stats.atropellos || 0, score: G.player.score || 0, clock: G.clock };
        G.triggerPoliceRadio('FURGÓN 7 A CENTRAL: iniciamos ruta de recaudación con escolta.');
        showToast('💰 EL GOLPE: localiza el furgón blindado y embístelo hasta pararlo');
      },
      reset(cd) { this.ph = 0; this.cd = cd; if (this.van) { const v = this.van; setTimeout(() => { if (Game.player.inVehicle !== v) v.gone = true; }, 25000); } this.van = null; this.esc = null; },
      fail(msg) { showToast(msg); if (this.van && this.ph === 1) this.van.gone = true; this.reset(50); },
      waypoint() {
        if (this.ph === 1 || this.ph === 2) return this.van ? { x: this.van.x, y: this.van.y, color: '#facc15' } : null;
        if (this.ph === 3) return { x: this.HOME.x, y: this.HOME.y, color: '#4ade80' };
        return null;
      },
      context() {
        const G = Game, P = G.player;
        if (this.ph === 0 && this.spot && Math.hypot(P.x - this.spot.x, P.y - this.spot.y) < 40) return { type: 'v5', icon: '💰', label: 'EL\nGOLPE', border: '#fbbf24', bg: 'rgba(120,53,15,0.92)', run: () => this.offer() };
        if (this.van && (this.ph === 1 || this.ph === 2) && Math.hypot(P.x - this.van.x, P.y - this.van.y) < 72) {
          if (this.ph === 1) return { type: 'v5', icon: '🛡️', label: 'BLINDADO', border: '#f87171', bg: 'rgba(127,29,29,0.88)', run: () => showToast('🛡️ Está blindado y en marcha: páralo a golpes con un coche') };
          return { type: 'v5', icon: '🔐', label: 'REVENTAR\nPUERTA', border: '#fbbf24', bg: 'rgba(120,53,15,0.92)', run: () => this.crack() };
        }
        return null;
      },
      crack() {
        if (MG.active) return;
        const G = Game;
        if (G.peds.some(p => p.golpeGuard && p.hp > 0 && Math.hypot(p.x - this.van.x, p.y - this.van.y) < 260)) { showToast('🔫 ¡Primero los vigilantes!'); return; }
        MG.start('safe', { b: { name: 'FURGÓN BLINDADO' }, title: '🔐 REVENTANDO EL FURGÓN BLINDADO', done: (r) => {
          if (r.win) this.grab();
          else { G.addCalenton(0.8); G.camera.shake = 8; showToast('🚨 ¡Ha saltado la alarma del furgón! Inténtalo otra vez, rápido'); }
        } });
      },
      grab() {
        const G = Game, P = G.player;
        this.loot = Math.round((3600 + G.getLevel() * 260) * (G.getChar().id === 'merche' ? 1.25 : 1) / 50) * 50;
        this.ph = 3; AudioEngine.playCash(); G.camera.shake = 10;
        if (P.calenton < 4) G.addCalenton(4 - P.calenton);
        G.spawnSparks(this.van.x, this.van.y, 14, 0, 6.3);
        G.addPopup(P.x, P.y - 30, '💰 SACAS DEL FURGÓN', '#facc15');
        Cine.slow(1.0, 0.3, '¡A CORRER!', true);
        G.triggerPoliceRadio('A TODAS LAS UNIDADES: atraco al furgón de la Caja. Sospechoso huye con el botín.');
        showToast(`💰 ¡${v5fmt(this.loot)} PTA en sacas! Huye al Piso Franco`);
      },
      stopVan() {
        const G = Game, v = this.van;
        v.isCivilTraffic = false; v.stopped = true; v.hp = this.STOP; v.curAiSpeed = 0; this.ph = 2; this.openT = 0;
        G.camera.shake = 14; G.spawnSparks(v.x, v.y, 18, 0, 6.3); AudioEngine.playCrash(1);
        for (let k = 0; k < 2; k++) G.peds.push({
          id: 'golpe_guard_' + Date.now() + k, role: 'police', charRole: 'police', golpeGuard: true,
          x: v.x + Math.cos(v.angle + (k ? -1 : 1) * Math.PI / 2) * 34, y: v.y + Math.sin(v.angle + (k ? -1 : 1) * Math.PI / 2) * 34,
          angle: 0, walkPhase: 0, hp: 90, maxHp: 90, free: true, moveTimer: 0, shootCd: 1.4 + k * 0.5, strafeDir: k ? -1 : 1, aiState: 'combat'
        });
        Cine.slow(1.3, 0.22, '¡FURGÓN PARADO!', true);
        setTimeout(() => Cine.snap(), 120);
        G.addScore(400, 'FURGÓN PARADO', '#facc15');
        showToast('💥 ¡Parado! Bájate, quita de en medio a los vigilantes y revienta la puerta');
      },
      win() {
        const G = Game, P = G.player, atr = (G.stats.atropellos || 0) - this.base.atr, secs = Math.round(G.clock - this.base.clock);
        P.pelas += this.loot; AudioEngine.playCash(); G.stat('golpes'); G.addRespect(120);
        G.addScore(1500, 'GOLPE MAESTRO', '#4ade80');
        const al = this.alias(), est = (P.score || 0) - this.base.score, pta = v5fmt(this.loot);
        const tit = [`«${al}» revienta el furgón de la Caja`, `Golpe de película: ${pta} pesetas vuelan`, `Asalto al blindado a plena calle`][Math.floor(Math.random() * 3)];
        Cine.portada({
          fecha: '12 de diciembre de 1984', photo: Cine.shot, titular: tit,
          subtitulo: `El atracador embistió el vehículo hasta detenerlo, redujo a los vigilantes y se esfumó con ${pta} pesetas. La policía no tiene ni rastro.`,
          pie: 'El furgón, inmovilizado en plena calzada tras la embestida. (Foto: El Suceso)',
          parte: [`BOTÍN: ${pta} PTA`, `DURACIÓN: ${Math.floor(secs / 60)} min ${secs % 60} s`, `ATROPELLOS: ${atr}`, `ESTILO: +${v5fmt(est)}`, `DETENIDOS: 0`],
          texto: [
            `BARCELONA.— Un individuo conocido en el Besòs como «${al}» asaltó anoche el furgón blindado que transportaba la recaudación semanal, en un golpe que los vecinos describen como "de cine".`,
            atr > 0 ? `En su huida arrolló a ${atr} ${atr === 1 ? 'persona' : 'personas'}, según fuentes de la Jefatura, que califican al sospechoso de "extremadamente temerario al volante".` : `Sorprende la limpieza del golpe: ni un solo peatón resultó herido, según fuentes de la Jefatura.`,
            `"Oímos el golpe, luego las sirenas, y cuando nos asomamos ya no quedaba nadie", relata una vecina. El inspector al cargo ha declinado hacer declaraciones.`,
            `En el barrio, mientras tanto, nadie ha visto nada. Ni piensa verlo.`
          ]
        });
        this.reset(240);
      },
      busted() {
        if (this.ph === 0) return false;
        const al = this.alias(), had = this.ph === 3;
        Cine.portada({
          fecha: '12 de diciembre de 1984', photo: Cine.shot, titular: had ? `Cazado con las sacas del furgón` : `Fracasa el asalto al furgón blindado`,
          subtitulo: `«${al}» duerme esta noche en los calabozos de Vía Laietana. ${had ? 'El botín ha sido recuperado íntegro.' : 'El dinero nunca llegó a salir del vehículo.'}`,
          pie: 'Momento de la detención del sospechoso. (Foto: El Suceso)',
          parte: [`BOTÍN: 0 PTA`, `DETENIDOS: 1`, `FIANZA: pagada`, `PRÓXIMO INTENTO: pronto`],
          texto: [`BARCELONA.— La policía frustró anoche el intento de asalto al furgón de la Caja. El detenido, vecino del Besòs, pasará a disposición judicial.`, `"Tarde o temprano caen todos", declaró un agente. En el barrio opinan otra cosa: "Ese sale mañana y lo vuelve a intentar".`]
        });
        if (this.van) this.van.gone = true;
        this.reset(60); return true;
      },
      update(dt) {
        const G = Game, P = G.player;
        if (this.cd > 0) this.cd -= dt;
        if (!this.spot) {
          search: for (let r = 0; r < 400; r += 40) for (let a = 0; a < 6.28; a += 0.5) {
            const x = 340 + Math.cos(a) * r, y = 560 + Math.sin(a) * r, ci = Math.floor(x / TILE_SIZE), ri = Math.floor(y / TILE_SIZE);
            if (!G.collidesWorld(x, y, 16) && !G.roadTileCols.includes(ci) && !G.roadTileRows.includes(ri)) { this.spot = { x, y }; break search; }
          }
          if (!this.spot) this.spot = { x: 600, y: 600 };
        }
        if (this.ph === 0) return;
        const v = this.van, pos = v5pos();
        if (!v || !G.vehicles.includes(v)) { if (this.ph < 3) { this.fail('💨 El furgón se ha perdido. El Soplón tendrá otro chivatazo luego'); return; } }
        if (this.ph === 1) {
          this.t -= dt;
          if (this.t <= 0) { this.fail('⌛ El furgón ha llegado al depósito. Golpe cancelado'); return; }
          if (this.lastHp !== undefined && v.hp < this.lastHp) v.hp -= (this.lastHp - v.hp) * 3.5;
          this.lastHp = v.hp;
          if (!this.hit && v.hp < this.HP - 1) {
            this.hit = true; v.panicTimer = 9999;
            const target = G.hasItem('pasamontanas') ? 2 : 3; if (P.calenton < target) G.addCalenton(target - P.calenton);
            if (this.esc && G.vehicles.includes(this.esc)) { const e = this.esc; e.isPoliceAI = true; e.isCivilTraffic = false; e.isPatrol = false; e.sirenOn = true; }
            G.triggerPoliceRadio('FURGÓN 7: ¡NOS ESTÁN EMBISTIENDO! ¡Solicito refuerzos!');
          }
          if (v.hp <= this.STOP) this.stopVan();
        } else if (this.ph === 2) {
          this.openT += dt;
          if (this.openT > 22) { this.openT = 0; G.addCalenton(0.5); }
          if (v.hp < 60) v.hp = 60;
        } else if (this.ph === 3) {
          if (Math.hypot(pos.x - this.HOME.x, pos.y - this.HOME.y) < 90) {
            const near = G.vehicles.some(c => c.isPoliceAI && Math.hypot(c.x - pos.x, c.y - pos.y) < 330) || G.peds.some(p => p.role === 'police' && Math.hypot(p.x - pos.x, p.y - pos.y) < 260) || (Heli.on && Math.hypot(Heli.sx - pos.x, Heli.sy - pos.y) < 170);
            if (near) { this.warnT -= dt; if (this.warnT <= 0) { this.warnT = 3; showToast('👮 Tienes a la pasma encima: despístalos antes de entrar al Piso Franco'); } }
            else this.win();
          }
        }
      },
      renderGround(ctx) {
        const G = Game;
        if (this.ph === 0 && this.spot) {
          const s = this.spot, pu = 0.5 + 0.5 * Math.sin(G.tick * 4), rdy = this.cd <= 0;
          ctx.fillStyle = rdy ? `rgba(251,191,36,${0.18 + 0.2 * pu})` : 'rgba(120,113,108,0.25)'; ctx.beginPath(); ctx.arc(s.x, s.y, 30 + pu * 4, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = rdy ? '#fbbf24' : '#78716c'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]); ctx.lineDashOffset = -G.tick * 14; ctx.stroke(); ctx.setLineDash([]);
        }
      },
      renderWorld(ctx) {
        const G = Game;
        if (this.ph === 0 && this.spot) {
          const s = this.spot, tex = SpriteAtlas.tex.char_quinqui_3 || SpriteAtlas.tex.char_quinqui_0;
          if (V6I.ok('soplon')) v6bill(ctx, 'soplon', s.x, s.y, v5pos().x < s.x, 0, 40, Object.assign(s._o || (s._o = {}), { angle: Math.atan2(v5pos().y - s.y, v5pos().x - s.x) })); else if (tex) { const o = this._np || (this._np = { x: s.x, y: s.y, angle: 0 }); const pp = v5pos(); o.angle = Math.atan2(pp.y - s.y, pp.x - s.x); drawPerson(ctx, tex, o, false); }
          ctx.textAlign = 'center'; if (G.nearP(s.x, s.y, 110)) { ctx.font = 'bold 11px "Share Tech Mono", monospace'; ctx.fillStyle = '#000'; ctx.fillText('EL SOPLÓN', s.x + 1, s.y + 25); ctx.fillStyle = this.cd > 0 ? '#a8a29e' : '#fbbf24'; ctx.fillText('EL SOPLÓN', s.x, s.y + 24); }
          ctx.font = '18px sans-serif'; ctx.fillText(this.cd > 0 ? '⏳' : '💰', s.x, s.y - 42 + Math.sin(G.tick * 3) * 3);
        }
        if (this.van && (this.ph === 1 || this.ph === 2)) {
          const v = this.van, pu = 0.5 + 0.5 * Math.sin(G.tick * 6);
          ctx.strokeStyle = `rgba(250,204,21,${0.5 + 0.4 * pu})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(v.x, v.y, 46 + pu * 5, 0, Math.PI * 2); ctx.stroke();
          ctx.font = '20px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(this.ph === 1 ? '💰' : '🔐', v.x, v.y - 44);
        }
        if (this.ph === 3) { const P = v5pos(); ctx.font = '16px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('💰', P.x + 14, P.y - 26 + Math.sin(G.tick * 8) * 2); }
      },
      hud(ctx, w, h) {
        if (this.ph === 0) return;
        const bw = Math.min(360, w * 0.6), x = (w - bw) / 2, y = h - 118 - h * 0.095 * Cine.bars;
        ctx.save(); ctx.fillStyle = 'rgba(12,10,9,0.82)'; ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.rect(x, y, bw, 46); ctx.fill(); ctx.stroke();
        ctx.font = 'bold 13px "Chakra Petch", sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fbbf24';
        const txt = this.ph === 1 ? (this.hit ? '💥 EMBISTE EL FURGÓN HASTA PARARLO' : '🔎 LOCALIZA EL FURGÓN Y EMBÍSTELO') : (this.ph === 2 ? '🔐 A PIE: VIGILANTES FUERA Y REVIENTA LA PUERTA' : `💰 ${v5fmt(this.loot)} PTA · HUYE AL PISO FRANCO`);
        ctx.fillText(txt, w / 2, y + 17);
        if (this.ph === 1 && this.van) {
          const f = v5clamp((this.van.hp - this.STOP) / (this.HP - this.STOP), 0, 1);
          ctx.fillStyle = '#292524'; ctx.fillRect(x + 12, y + 26, bw - 84, 10); ctx.fillStyle = f > 0.5 ? '#a1a1aa' : (f > 0.25 ? '#f59e0b' : '#ef4444'); ctx.fillRect(x + 12, y + 26, (bw - 84) * f, 10);
          ctx.font = 'bold 13px "Share Tech Mono", monospace'; ctx.textAlign = 'right'; ctx.fillStyle = this.t < 30 ? '#f87171' : '#e7e5e4'; ctx.fillText(`⏱ ${Math.ceil(this.t)}s`, x + bw - 10, y + 36);
        } else { ctx.font = '11px "Share Tech Mono", monospace'; ctx.fillStyle = '#a8a29e'; ctx.fillText(this.ph === 2 ? 'Acércate a la trasera y pulsa ACCIÓN' : 'Sin policía cerca al llegar', w / 2, y + 36); }
        ctx.restore();
      }
    };

    /* ---------- CIUDAD VIVA: tranvía del paseo, autobuses, metro y vecinos ---------- */
    const City = {
      stations: [], tram: null, built: false, busT: 4, chivT: 6, barkT: 5, bellT: 0, TX: 2736,
      build() {
        const G = Game, K = TILE_SIZE; this.built = true;
        [['BESÒS', 7, 2], ['PARAL·LEL', 12, 11], ['BELLVITGE', 12, 21], ['SANT ANTONI', 17, 6], ['BARCELONETA', 22, 16], ['EL RAVAL', 12, 26], ['EL PORT', 17, 36], ['CINE AVENIDA', 7, 21]].forEach(([name, c, r]) => {
          const cands = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
          for (const [dx, dy] of cands) {
            const x = c * K + 48 + dx * 74, y = r * K + 48 + dy * 74;
            if (!G.collidesWorld(x, y, 22) && !G.booths.some(b => Math.hypot(b.x - x, b.y - y) < 60) && !G.buildings.some(b => b.doorX !== null && Math.hypot(b.doorX - x, b.doorY - y) < 110) && !G.turfCorners.some(t => Math.hypot(t.x - x, t.y - y) < 120)) { this.stations.push({ name, x, y }); break; }
          }
        });
        G.vehicles.forEach(v => { if (Math.abs(v.x - this.TX) < 46 && !v.isCivilTraffic) v.x = this.TX - 74; });
        this.tram = { x: this.TX, y: 300, dir: 1, sp: 0, wait: 0, stops: [260, 900, 1500, 2100, 2700, 3300, 3720], next: 1 };
      },
      obb(e, ang, hl, hwid, moving) {
        // empuja al jugador (a pie o en coche) fuera de un vehículo largo
        const G = Game, P = G.player, t = P.inVehicle || P, r = P.inVehicle ? 20 : 9;
        const dx = t.x - e.x, dy = t.y - e.y, ca = Math.cos(ang), sa = Math.sin(ang), al = dx * ca + dy * sa, la = -dx * sa + dy * ca;
        if (Math.abs(al) > hl + r || Math.abs(la) > hwid + r) return false;
        const pa = hl + r - Math.abs(al), pl = hwid + r - Math.abs(la);
        let nx, ny; if (pl < pa) { const s = la >= 0 ? 1 : -1; nx = -sa * s * pl; ny = ca * s * pl; } else { const s = al >= 0 ? 1 : -1; nx = ca * s * pa; ny = sa * s * pa; }
        if (!G.collidesWorld(t.x + nx, t.y + ny, r)) { t.x += nx; t.y += ny; }
        if (P.inVehicle) { const sp = Math.hypot(t.vx, t.vy); if (sp > 90 && (e.hitCd || 0) <= 0) { e.hitCd = 0.6; t.hp -= 5 + sp * 0.03; G.onCrash && G.onCrash(sp); G.spawnSparks(t.x, t.y, 5, 0, 6.3); AudioEngine.playCrash(0.6); } t.vx *= 0.82; t.vy *= 0.82; }
        else if (moving && (e.hitCd || 0) <= 0) { e.hitCd = 0.8; P.hp -= 22; G.damageFlash = 0.6; G.camera.shake = 8; G.addPopup(P.x, P.y - 20, '¡ARROLLADO!', '#f87171'); }
        return true;
      },
      update(dt) {
        const G = Game, P = G.player, pos = v5pos();
        if (!this.built) this.build();
        SpriteAtlas.tex.bus = V5I.bus;
        // tranvía del paseo
        const t = this.tram;
        if (t.hitCd > 0) t.hitCd -= dt;
        const ahead = (pos.y - t.y) * t.dir, blocked = Math.abs(pos.x - t.x) < 34 && ahead > 60 && ahead < 190;
        if (blocked && this.bellT <= 0 && Math.abs(t.sp) > 10) { this.bellT = 1.6; this.bell(); }
        if (this.bellT > 0) this.bellT -= dt;
        if (t.wait > 0) { t.wait -= dt; t.sp += (0 - t.sp) * Math.min(1, dt * 4); if (t.wait <= 0) { if (t.next >= t.stops.length - 1 && t.dir > 0) t.dir = -1; else if (t.next <= 0 && t.dir < 0) t.dir = 1; t.next += t.dir; this.near(t, 520) && this.bell(); } }
        else {
          const dS = (t.stops[t.next] - t.y) * t.dir, tgt = blocked ? 0 : Math.min(120, Math.max(26, dS * 1.2));
          t.sp += (tgt - t.sp) * Math.min(1, dt * 2.2); t.y += t.dir * t.sp * dt;
          if (dS < 3) { t.y = t.stops[t.next]; t.wait = 3.5; }
        }
        this.obb(t, Math.PI / 2, 76, 21, t.sp > 30);
        G.peds.forEach(p => { if (Math.abs(p.x - t.x) < 24 && Math.abs(p.y - t.y) < 80) p.x += (p.x < t.x ? -1 : 1) * 60 * dt; });
        G.vehicles.forEach(v => { if (v !== P.inVehicle && Math.abs(v.x - t.x) < 40 && Math.abs(v.y - t.y) < 104) v.x += (v.x < t.x ? -1 : 1) * 90 * dt; });
        // autobuses de línea
        this.busT -= dt;
        if (this.busT <= 0) {
          this.busT = 6;
          if (G.vehicles.filter(v => v.specKey === 'bus').length < 2) { const sp = G.roadSpawnPoint(pos.x, pos.y, 700, 1100); if (sp) G.vehicles.push(Golpe.mkVeh('bus', sp.x, sp.y, sp.angle, { despawnFar: true, id: 'bus_' + Date.now() })); }
        }
        G.vehicles.forEach(v => { if (v.specKey === 'bus' && v !== P.inVehicle) this.obb(v, v.angle, 50, 15, false); });
        // vecinos: chivatos y saludos
        if (pos.x > 0 && pos.x < WORLD_SIZE) {
          this.chivT -= dt;
          if (this.chivT <= 0) {
            this.chivT = 16 + Math.random() * 12;
            if (P.calenton >= 1 && P.calenton < 4 && !G.peds.some(p => p.chiv > 0)) {
              const c = G.peds.filter(p => p.role === 'civil' && !p.abuela && p.hp > 0 && Math.hypot(p.x - pos.x, p.y - pos.y) < 280);
              if (c.length && Math.random() < 0.45) { const p = c[(Math.random() * c.length) | 0]; p.chiv = 6.5; p.chivHp = p.hp; G.addPopup(p.x, p.y - 30, '📞 ¡Policía! ¡Está aquí!', '#f87171'); G.notify && G.notify('📞', 'Un vecino va a dar el chivatazo: cállalo o piérdete de vista', 'warn'); }
            }
          }
          G.peds.forEach(p => {
            if (!(p.chiv > 0)) return;
            p.chiv -= dt;
            if (p.hp < p.chivHp) { p.chiv = 0; G.addPopup(p.x, p.y - 30, '¡Vale, vale, no he visto nada!', '#4ade80'); G.addScore(40, 'CHIVATO CALLADO', '#4ade80'); }
            else if (Math.hypot(p.x - pos.x, p.y - pos.y) > 520) { p.chiv = 0; G.addPopup(pos.x, pos.y - 30, 'Te han perdido de vista', '#a8a29e'); }
            else if (p.chiv <= 0) { G.addCalenton(0.7); G.triggerPoliceRadio('CENTRAL: aviso de un vecino, sospechoso localizado en ' + G.getDistrictAt(pos.x, pos.y).name + '.'); }
          });
          this.barkT -= dt;
          if (this.barkT <= 0 && !P.inVehicle) {
            this.barkT = 6 + Math.random() * 6;
            const z = G.getDistrictAt(pos.x, pos.y).id, al = Golpe.alias(), lv = G.getLevel();
            const c = G.peds.filter(p => p.hp > 0 && !p.chiv && Math.hypot(p.x - pos.x, p.y - pos.y) < 130 && (p.role === 'civil' || p.role === 'friendly' || p.role === 'rival'));
            if (c.length) {
              const p = c[(Math.random() * c.length) | 0]; let L = null;
              if (p.role === 'rival') L = ['¿Tú qué miras, payo?', 'Este no es tu barrio', `Dile a los del Besòs que aquí mandamos nosotros`];
              else if (P.calenton >= 2) L = ['¡Corre, que vienen los grises!', 'Yo no he visto nada...', '¡Por ahí no, que hay control!'];
              else if (z === 'friendly' && lv >= 2) L = [`¡Ese ${al}!`, '¡Máquina!', `¡${al}, invita a algo!`, '¡Dale caña al coche!', 'Cuidao con los grises, que andan cerca'];
              else if (lv >= 6) L = [`Mira, ese es ${al}...`, 'No le mires, no le mires', 'Ese sale en los papeles'];
              if (L) G.addPopup(p.x, p.y - 30, L[(Math.random() * L.length) | 0], p.role === 'rival' ? '#fca5a5' : '#e7e5e4');
            }
          }
        }
      },
      near(e, d) { const p = v5pos(); return Math.hypot(p.x - e.x, p.y - e.y) < d; },
      bell() { if (!this.near(this.tram, 600)) return; AudioEngine.playOneShot(1760, 'triangle', 0.35, 0.05); setTimeout(() => AudioEngine.playOneShot(1760, 'triangle', 0.4, 0.05), 190); },
      context() {
        const P = Game.player, st = this.stations.find(s => Math.hypot(P.x - s.x, P.y - s.y) < 44);
        if (st) return { type: 'v5', icon: '🚇', label: 'METRO', border: '#f87171', bg: 'rgba(127,29,29,0.9)', run: () => this.metroModal(st) };
        return null;
      },
      metroModal(st) {
        const G = Game;
        if (G.vehicles.some(c => c.isPoliceAI && Math.hypot(c.x - st.x, c.y - st.y) < 280) || G.peds.some(p => p.role === 'police' && Math.hypot(p.x - st.x, p.y - st.y) < 220)) { showToast('👮 Con la pasma mirando no te cuelas en el metro'); return; }
        const rows = this.stations.map((s, i) => s === st ? '' : `<button class="btn-84 btn-blue" style="display:block;width:100%;margin:5px 0;text-align:left" onclick="City.ride(${i})">🚇 ${s.name} <span style="float:right;color:#a8a29e">${Math.round(Math.hypot(s.x - st.x, s.y - st.y) / 100) * 100} m</span></button>`).join('');
        openModal(`🚇 METRO · ${st.name}`, `<p style="margin:0 0 6px">Billete: <b>20 PTA</b>${G.player.calenton >= 1 ? ' · bajo tierra pierdes <b>1 nivel de búsqueda</b>' : ''}.</p>${rows}`, `<button class="btn-84 btn-amber" onclick="closeModal()">Me quedo</button>`);
      },
      ride(i) {
        const G = Game, P = G.player, s = this.stations[i];
        if (P.pelas < 20) { showToast('💸 No te llega ni para el billete. Cuélate otro día'); return; }
        closeModal(); P.pelas -= 20; P.x = s.x; P.y = s.y + 40; const fs = Libre.spot(P.x, P.y, 12); if (fs) { P.x = fs.x; P.y = fs.y; }
        P.vx = P.vy = 0; G.camera.x = P.x; G.camera.y = P.y; G.clock += 18;
        if (P.calenton >= 1) { P.calenton = Math.max(0, P.calenton - 1); G.vehicles.forEach(v => { if (v.isPoliceAI) v.gone = true; }); }
        Cine.fade = 1.3; G.stat('metro');
        AudioEngine.playOneShot(70, 'sawtooth', 1.1, 0.09, 40); setTimeout(() => AudioEngine.playOneShot(988, 'sine', 0.25, 0.05), 900);
        showToast(`🚇 Próxima estación: ${s.name}`); G.updateHud();
      },
      renderGround(ctx) {
        const G = Game, cam = G.camera, vh = G.canvas.height / 2 / cam.zoom + 60, vw = G.canvas.width / 2 / cam.zoom + 120;
        if (!this.built) return;
        if (Math.abs(this.TX - cam.x) < vw + 40) {
          const y0 = Math.max(150, cam.y - vh), y1 = Math.min(WORLD_H - 60, cam.y + vh), X = this.TX;
          ctx.fillStyle = 'rgba(60,54,48,0.55)'; ctx.fillRect(X - 20, y0, 40, y1 - y0);
          ctx.fillStyle = '#3f372f'; for (let y = Math.ceil(y0 / 22) * 22; y < y1; y += 22) ctx.fillRect(X - 17, y, 34, 5);
          ctx.fillStyle = '#9ca3af'; ctx.fillRect(X - 12, y0, 3, y1 - y0); ctx.fillRect(X + 9, y0, 3, y1 - y0);
          this.tram.stops.forEach((sy, i) => { if (sy < y0 - 40 || sy > y1 + 40) return; if (City25.drawTramStop(ctx, X, sy)) return; ctx.fillStyle = '#1e3a8a'; ctx.fillRect(X + 30, sy - 26, 12, 52); ctx.fillStyle = '#facc15'; ctx.fillRect(X + 30, sy - 26, 12, 6); ctx.fillStyle = '#e5e7eb'; ctx.font = 'bold 9px "Share Tech Mono", monospace'; ctx.textAlign = 'left'; ctx.fillText('TRANVIA', X + 46, sy + 3); });
        }
        this.stations.forEach(s => {
          if (Math.abs(s.x - cam.x) > vw || Math.abs(s.y - cam.y) > vh + 60) return;
          if (City25.drawMetro(ctx, s)) {} else if (V5I.ok('metro')) ctx.drawImage(V5I.metro, s.x - 30, s.y - 32, 60, 60 * V5I.metro.naturalHeight / V5I.metro.naturalWidth);
          ctx.font = 'bold 10px "Share Tech Mono", monospace'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(10,10,14,0.85)'; const tw = ctx.measureText('Ⓜ ' + s.name).width + 10; ctx.fillRect(s.x - tw / 2, s.y + 30, tw, 14); ctx.fillStyle = '#fca5a5'; ctx.fillText('Ⓜ ' + s.name, s.x, s.y + 41);
        });
      },
      renderWorld(ctx) {
        const G = Game, cam = G.camera, t = this.tram;
        if (!t) return;
        if (Math.abs(t.x - cam.x) < G.canvas.width / 2 / cam.zoom + 120 && Math.abs(t.y - cam.y) < G.canvas.height / 2 / cam.zoom + 120) {
          if (!City25.drawTram(ctx, t)) {
          ctx.save(); ctx.translate(t.x + 5, t.y + 7); ctx.rotate(Math.PI / 2); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-76, -20, 152, 40); ctx.restore();
          ctx.save(); ctx.translate(t.x, t.y); ctx.rotate(t.dir > 0 ? Math.PI / 2 : -Math.PI / 2);
          if (V5I.ok('tram')) ctx.drawImage(V5I.tram, -78, -21, 156, 42); else { ctx.fillStyle = '#1d4ed8'; ctx.fillRect(-76, -19, 152, 38); }
          ctx.restore(); }
          ctx.strokeStyle = 'rgba(20,20,24,0.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(t.x, t.y - 200); ctx.lineTo(t.x, t.y + 200); ctx.stroke();
        }
        G.peds.forEach(p => { if (p.chiv > 0) { ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('📞', p.x, p.y - 30 + Math.sin(G.tick * 12) * 2); ctx.fillStyle = '#ef4444'; ctx.fillRect(p.x - 14, p.y - 24, 28 * (p.chiv / 6.5), 3); } });
      }
    };

    /* ---------- RUMBA REACTIVA: guitarra, palmas, cajón y bajo generados al vuelo ---------- */
    const Rumba = {
      g: null, next: 0, step: 0, bufs: {}, noise: null, vol: 0, zone: 'friendly',
      CH: {
        friendly: [[57, 60, 64, 69], [55, 59, 62, 67], [53, 57, 60, 65], [52, 56, 59, 64]],
        neutral: [[57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67], [52, 56, 59, 64]],
        rival: [[50, 57, 62, 65], [48, 55, 60, 64], [46, 53, 58, 62], [45, 52, 57, 61]],
        mar: [[48, 55, 60, 64], [55, 59, 62, 67], [57, 60, 64, 69], [53, 57, 60, 65]]
      },
      f(m) { return 440 * Math.pow(2, (m - 69) / 12); },
      ensure() {
        const A = AudioEngine; if (!A.ctx || !A.master) return false;
        if (!this.g) {
          this.g = A.ctx.createGain(); this.g.gain.value = 0; const lp = A.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; this.g.connect(lp); lp.connect(A.master);
          const n = A.ctx.createBuffer(1, A.ctx.sampleRate * 0.5, A.ctx.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noise = n;
        }
        return true;
      },
      ks(m) {
        if (this.bufs[m]) return this.bufs[m];
        const c = AudioEngine.ctx, sr = c.sampleRate, N = Math.round(sr / this.f(m)), len = Math.floor(sr * 0.9), b = c.createBuffer(1, len, sr), d = b.getChannelData(0);
        let prev = 0; for (let i = 0; i < N; i++) { const r = Math.random() * 2 - 1; prev = prev * 0.45 + r * 0.55; d[i] = prev; }
        for (let i = N; i < len; i++) d[i] = 0.4975 * (d[i - N] + d[Math.max(0, i - N - 1)]);
        return (this.bufs[m] = b);
      },
      pluck(m, t, v) { const c = AudioEngine.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = this.ks(m); g.gain.value = v; s.connect(g); g.connect(this.g); s.start(t); },
      burst(t, v, freq, q, dur) { const c = AudioEngine.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); s.connect(f); f.connect(g); g.connect(this.g); s.start(t, Math.random() * 0.3, dur + 0.02); },
      clap(t, v) { this.burst(t, v, 1500, 1.1, 0.05); this.burst(t + 0.011, v * 0.8, 1900, 1.3, 0.06); },
      tone(freq, t, dur, v, type, slide) { const c = AudioEngine.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g); g.connect(this.g); o.start(t); o.stop(t + dur + 0.02); },
      strum(ch, t, v, up) { const ns = up ? ch.slice(1).reverse() : ch; ns.forEach((m, i) => this.pluck(m, t + i * 0.013, v * (up ? 0.6 : 1) * (0.85 + Math.random() * 0.3))); },
      thunder() { if (!AudioEngine.enabled || !this.ensure()) return; const c = AudioEngine.ctx, t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; f.type = 'lowpass'; f.frequency.setValueAtTime(420, t); f.frequency.exponentialRampToValueAtTime(60, t + 2.2); g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 2.4); s.connect(f); f.connect(g); g.connect(AudioEngine.master); s.start(t); s.stop(t + 2.5); },
      sched(st, t, heat, zone) {
        const bar = Math.floor(st / 16) % 4, s = st % 16, ch = this.CH[zone][bar], root = ch[0] - 12, mar = zone === 'mar';
        const D = [0, 6, 10], U = [3, 8, 13];
        if (D.includes(s)) this.strum(ch, t, 0.2, false); else if (U.includes(s)) this.strum(ch, t, 0.17, true);
        if (s === 4 || s === 12) { this.burst(t, 0.22, 240, 0.8, 0.07); if (!mar) this.strum(ch, t, 0.07, false); }
        const palm = heat >= 3 ? [0, 2, 3, 6, 8, 10, 11, 14] : (mar ? [4, 12] : [0, 3, 6, 10, 12]);
        if (palm.includes(s)) this.clap(t, (s === 3 || s === 10 ? 0.2 : 0.13) * (mar ? 0.6 : 1));
        if (!mar || heat >= 1) { const bz = { 0: root, 6: root + 7, 10: root + 12, 14: root + (bar === 3 ? 1 : 10) }[s]; if (bz !== undefined) this.tone(this.f(bz), t, 0.22, 0.2, 'triangle'); }
        if (heat >= 1 && (s === 0 || s === 8 || (heat >= 3 && (s === 4 || s === 12 || s === 14)))) this.tone(118, t, 0.13, 0.3, 'sine', 44);
        if (heat >= 2 && s % 2 === 0) { const sc = [0, 2, 3, 0, 4, 3, 2, 1], m = ch[sc[(s / 2 + bar * 3) % 8] % ch.length] + 12; this.tone(this.f(m), t, 0.11, 0.035, 'square'); }
        if (zone === 'neutral' && s % 4 === 2) this.tone(this.f(ch[(s >> 2) % 4] + 12), t, 0.2, 0.028, 'sawtooth');
        if (zone === 'rival' && s === 0) this.tone(this.f(root - 12), t, 1.1, 0.12, 'sawtooth');
        if (heat >= 4 && s % 4 === 0) this.burst(t, 0.05, 7000, 2, 0.03);
      },
      frame(dt) {
        const A = AudioEngine, G = Game, P = G.player;
        if (!A.enabled || !this.ensure() || A.ctx.state !== 'running') return;
        const heat = Math.floor(P.calenton), radio = P.inVehicle && A.stationIdx === 0, off = A.stationIdx === A.stations.length - 1;
        const paused = Cine.open || document.getElementById('modalOverlay').style.display === 'flex';
        const want = paused ? 0.12 : (radio ? 0.75 : ((!P.inVehicle && !off && P.calenton >= 1) ? 0.5 : 0));
        this.vol += (want - this.vol) * Math.min(1, dt * 2.5); this.g.gain.value = this.vol;
        if (want <= 0 && this.vol < 0.01) { this.next = 0; return; }
        const now = A.ctx.currentTime; if (this.next < now) { this.next = now + 0.06; }
        const pos = v5pos(), zid = pos.x > WORLD_SIZE || pos.x < 0 ? 'mar' : G.getDistrictAt(pos.x, pos.y).id;
        const spd = P.inVehicle ? Math.hypot(P.inVehicle.vx, P.inVehicle.vy) : 0;
        const bpm = (zid === 'mar' ? 92 : 102) + heat * 9 + (spd > 240 ? 6 : 0) - (Cine.t > 0 ? 30 : 0);
        while (this.next < now + 0.14) {
          if (this.step % 16 === 0) this.zone = this.CH[zid] ? zid : 'friendly';
          this.sched(this.step, this.next, heat, this.zone); this.step++; this.next += 60 / bpm / 4;
        }
      }
    };

    /* ---------- pegamento con el motor ---------- */
    const V5 = {
      update(dt) { City.update(dt); Golpe.update(dt); Heli.update(dt); },
      frame(dt) { Lux.frame(dt); Cine.frame(dt); Rumba.frame(dt); },
      context() { return Golpe.context() || City.context(); },
      renderGround(ctx) { City.renderGround(ctx); Golpe.renderGround(ctx); },
      renderWorld(ctx) { City.renderWorld(ctx); Golpe.renderWorld(ctx); },
      renderScreen(ctx, w, h, sx, sy) { Heli.draw(ctx, w, h, sx, sy); Golpe.hud(ctx, w, h); Cine.draw(ctx, w, h); },
      onBusted() { if (Golpe.ph > 0) { Cine.snap(); Golpe.busted(); } Heli.on = false; Heli.cd = 20; },
      boot() { Lux.sync(); Cine.sync(); }
    };
    setTimeout(() => V5.boot(), 0);

