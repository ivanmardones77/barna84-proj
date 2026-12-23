    /* ============================ MINIJUEGOS ============================ */
    const MG = {
      active: false, type: '', S: null, cb: null, raf: 0, last: 0,
      ptr: { x: 0, y: 0, down: false, jd: false, ju: false }, act: false, actJ: false, el: null,
      build() {
        if (this.el) return;
        const d = document.createElement('div'); d.id = 'mgOverlay';
        d.style.cssText = 'display:none;position:fixed;inset:0;z-index:300;background:rgba(0,0,0,.86);align-items:center;justify-content:center;flex-direction:column;gap:8px;padding:8px';
        d.innerHTML = '<div id="mgT" class="mono" style="color:#ffb703;font-weight:700;font-size:15px;text-align:center"></div><canvas id="mgC" width="640" height="380" style="width:min(96vw,640px);background:#111;border:2px solid #ffb703;border-radius:6px;touch-action:none;cursor:crosshair"></canvas><div id="mgH" class="mono" style="color:#d6d3d1;font-size:12px;text-align:center;max-width:94vw"></div><button class="btn-84 btn-red" id="mgX" style="padding:4px 14px">✖ Salir</button>';
        document.body.appendChild(d); this.el = d; this.c = d.querySelector('#mgC'); this.g = this.c.getContext('2d');
        const pos = (e) => { const r = this.c.getBoundingClientRect(); if (this.rot) { this.ptr.x = (e.clientY - r.top) * 640 / r.height; this.ptr.y = (r.right - e.clientX) * 380 / r.width; } else { this.ptr.x = (e.clientX - r.left) * 640 / r.width; this.ptr.y = (e.clientY - r.top) * 380 / r.height; } };
        const wrap = document.createElement('div'); wrap.id = 'mgWrap'; wrap.style.cssText = 'position:relative;flex:none'; this.c.parentNode.insertBefore(wrap, this.c); wrap.appendChild(this.c); this.wrap = wrap;
        const refit = () => { if (this.active) this.fitCanvas(); }; window.addEventListener('resize', refit); window.addEventListener('orientationchange', () => setTimeout(refit, 250));
        this.c.addEventListener('pointerdown', e => { pos(e); this.ptr.down = true; this.ptr.jd = true; this.c.setPointerCapture && this.c.setPointerCapture(e.pointerId); e.preventDefault(); });
        this.c.addEventListener('pointermove', e => { pos(e); });
        const up = e => { pos(e); if (this.ptr.down) this.ptr.ju = true; this.ptr.down = false; };
        this.c.addEventListener('pointerup', up); this.c.addEventListener('pointercancel', up);
        d.querySelector('#mgX').onclick = () => this.cancel();
        window.addEventListener('keydown', e => {
          if (!this.active) return;
          e.stopImmediatePropagation(); e.preventDefault();
          if (e.code === 'Escape') return this.cancel();
          if (!e.repeat) this.keyJ = e.code;
          if (['Space', 'KeyE', 'Enter'].includes(e.code) && !e.repeat) { this.act = true; this.actJ = true; }
        }, true);
        window.addEventListener('keyup', e => { if (this.active && ['Space', 'KeyE', 'Enter'].includes(e.code)) this.act = false; }, true);
      },
      start(type, opts) {
        this.build(); this.fitCanvas(); this.type = type; this.cb = opts.done || null; this.opts = opts; this.active = true;
        this.ptr.jd = this.ptr.ju = false; this.act = this.actJ = false;
        this.el.style.display = 'flex';
        this.el.querySelector('#mgT').textContent = opts.title || '';
        this.S = this['init_' + type](opts); this.last = performance.now();
        const loop = (t) => { if (!this.active) return; const dt = Math.min(0.04, (t - this.last) / 1000); this.last = t; this['upd_' + type](dt, this.S); this.draw(); this.ptr.jd = this.ptr.ju = false; this.actJ = false; this.keyJ = null; this.raf = requestAnimationFrame(loop); };
        this.raf = requestAnimationFrame(loop);
      },
      hint(t) { const h = this.el.querySelector('#mgH'); if (h.textContent !== t) h.textContent = t; },
      end(res) { if (!this.active) return; this.active = false; cancelAnimationFrame(this.raf); this.el.style.display = 'none'; window.focus(); const cb = this.cb; this.cb = null; if (cb) cb(res || {}); },
      cancel() { this.end({ cancelled: true, win: false }); },
      fitCanvas() {
        if (!this.c) return;
        const vw = window.innerWidth, vh = window.innerHeight, dpr = window.devicePixelRatio || 1;
        this.rot = false;                                // en vertical ya no se gira: se ve a lo ancho de la pantalla
        const cssW = this.rot ? Math.max(300, Math.min(vh - 150, vw * 0.96 * 640 / 380, 980)) : Math.max(240, Math.min(vw * 0.98, 980, (vh - 110) * 640 / 380));
        const cssH = cssW * 380 / 640;
        const R = Math.max(1, Math.min(3, Math.ceil(cssW * dpr / 640)));
        this.R = R; this.c.style.width = cssW + 'px'; this.c.style.height = cssH + 'px';
        if (this.wrap) {
          this.wrap.style.width = (this.rot ? cssH : cssW) + 'px'; this.wrap.style.height = (this.rot ? cssW : cssH) + 'px';
          this.c.style.position = 'absolute'; this.c.style.left = '0'; this.c.style.top = '0'; this.c.style.transformOrigin = '0 0';
          this.c.style.transform = this.rot ? `translate(${cssH}px,0) rotate(90deg)` : 'none';
        }
        if (this.c.width !== 640 * R) { this.c.width = 640 * R; this.c.height = 380 * R; }
      },
      draw() { const R = this.R || 1; this.g.setTransform(R, 0, 0, R, 0, 0); this.g.imageSmoothingEnabled = true; this.g.imageSmoothingQuality = 'high'; this['drw_' + this.type](this.g, this.S); },
      txt(g, t, x, y, size = 16, col = '#fff', al = 'center') { g.fillStyle = col; g.font = `bold ${size}px "Chakra Petch", sans-serif`; g.textAlign = al; g.fillText(t, x, y); },

      /* ---------- BILLAR ---------- */
      init_pool(o) {
        const r = 10, balls = [{ x: 170, y: 190, vx: 0, vy: 0, c: '#f8fafc', cue: true, in: false }];
        const cols = ['#ef4444', '#facc15', '#3b82f6', '#22c55e', '#f97316', '#a855f7'];
        let k = 0;
        [[430, 190], [450, 180], [450, 200], [470, 170], [470, 190], [470, 210]].forEach(([x, y]) => balls.push({ x, y, vx: 0, vy: 0, c: cols[k], n: ++k, in: false }));
        return { r, balls, shots: 8, drag: null, msg: '', t: 0, over: 0, bet: o.bet, scratch: false };
      },
      upd_pool(dt, S) {
        const L = 40, T = 50, R = 600, B = 330, r = S.r, bs = S.balls, P = this.ptr;
        const pockets = [[L, T], [320, T - 4], [R, T], [L, B], [320, B + 4], [R, B]];
        S.t += dt;
        if (S.over) { S.over -= dt; if (S.over <= 0) this.end({ win: S.win, bet: S.bet }); return; }
        const moving = bs.some(b => !b.in && Math.hypot(b.vx, b.vy) > 6);
        const cue = bs[0];
        if (!moving) {
          if (S.scratch) { cue.in = false; cue.x = 170; cue.y = 190; cue.vx = cue.vy = 0; S.scratch = false; }
          if (P.jd && !cue.in) S.drag = { x: P.x, y: P.y };
          if (S.drag) { S.drag.x = P.x; S.drag.y = P.y; }
          if (P.ju && S.drag) {
            const dx = cue.x - P.x, dy = cue.y - P.y, d = Math.hypot(dx, dy), pw = Math.min(1, d / 150);
            S.drag = null;
            if (pw > 0.06) { cue.vx = dx / d * pw * 820; cue.vy = dy / d * pw * 820; S.shots--; AudioEngine.playOneShot(180, 'triangle', 0.08, 0.1, 90); }
          }
          const left = bs.filter(b => !b.cue && !b.in).length;
          if (left === 0) { S.win = true; S.over = 1.4; S.msg = '¡LIMPIA LA MESA!'; }
          else if (S.shots <= 0 && !S.drag) { S.win = false; S.over = 1.4; S.msg = 'Sin tiros... pierdes la apuesta'; }
        }
        const sub = 4, h = dt / sub;
        for (let s = 0; s < sub; s++) {
          bs.forEach(b => { if (b.in) return; b.x += b.vx * h; b.y += b.vy * h; const f = Math.pow(0.985, h * 60); b.vx *= f; b.vy *= f; if (Math.hypot(b.vx, b.vy) < 5) { b.vx = b.vy = 0; }
            if (b.x < L + r) { b.x = L + r; b.vx = Math.abs(b.vx) * 0.88; } if (b.x > R - r) { b.x = R - r; b.vx = -Math.abs(b.vx) * 0.88; }
            if (b.y < T + r) { b.y = T + r; b.vy = Math.abs(b.vy) * 0.88; } if (b.y > B - r) { b.y = B - r; b.vy = -Math.abs(b.vy) * 0.88; }
            pockets.forEach(([px, py]) => { if (!b.in && Math.hypot(b.x - px, b.y - py) < 17) { b.in = true; b.vx = b.vy = 0; if (b.cue) { S.scratch = true; S.msg = '¡Blanca dentro! Pierdes el tiro'; } else AudioEngine.playOneShot(240, 'sine', 0.12, 0.1, 90); } }); });
          for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
            const a = bs[i], c = bs[j]; if (a.in || c.in) continue;
            let dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy);
            if (d < r * 2 && d > 0.01) {
              const nx = dx / d, ny = dy / d, ov = r * 2 - d; a.x -= nx * ov / 2; a.y -= ny * ov / 2; c.x += nx * ov / 2; c.y += ny * ov / 2;
              const rv = (a.vx - c.vx) * nx + (a.vy - c.vy) * ny;
              if (rv > 0) { a.vx -= rv * nx; a.vy -= rv * ny; c.vx += rv * nx; c.vy += rv * ny; if (rv > 60) AudioEngine.playOneShot(900 + Math.random() * 300, 'triangle', 0.03, 0.05); }
            }
          }
        }
      },
      drw_pool(g, S) {
        g.fillStyle = '#2b1a0e'; g.fillRect(0, 0, 640, 380);
        if (MGI.ok('mg_pool')) { g.drawImage(MGI.mg_pool, 0, 0, 640, 380); g.fillStyle = '#5a3a1e'; g.fillRect(28, 38, 584, 304); } else { g.fillStyle = '#5a3a1e'; g.fillRect(24, 34, 592, 312); }
        g.fillStyle = '#146c43'; g.fillRect(40, 50, 560, 280);
        g.fillStyle = 'rgba(255,255,255,.04)'; for (let i = 0; i < 14; i++) g.fillRect(40 + i * 40, 50, 20, 280);
        g.fillStyle = '#050505'; [[40, 50], [320, 46], [600, 50], [40, 330], [320, 334], [600, 330]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 17, 0, 7); g.fill(); });
        S.balls.forEach(b => { if (b.in) return; g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(b.x + 2, b.y + 3, S.r, 0, 7); g.fill(); const gr = g.createRadialGradient(b.x - 3, b.y - 3, 1, b.x, b.y, S.r); gr.addColorStop(0, '#fff'); gr.addColorStop(0.4, b.c); gr.addColorStop(1, '#000'); g.fillStyle = b.cue ? '#f8fafc' : gr; g.beginPath(); g.arc(b.x, b.y, S.r, 0, 7); g.fill(); if (b.n) this.txt(g, b.n, b.x, b.y + 4, 10, '#fff'); });
        const cue = S.balls[0];
        if (S.drag && !cue.in) {
          const dx = cue.x - S.drag.x, dy = cue.y - S.drag.y, d = Math.hypot(dx, dy) || 1, pw = Math.min(1, d / 150);
          g.strokeStyle = 'rgba(255,255,255,.55)'; g.setLineDash([6, 6]); g.lineWidth = 2; g.beginPath(); g.moveTo(cue.x, cue.y); g.lineTo(cue.x + dx / d * 200, cue.y + dy / d * 200); g.stroke(); g.setLineDash([]);
          g.strokeStyle = '#d6a45a'; g.lineWidth = 5; g.beginPath(); g.moveTo(cue.x - dx / d * (14 + pw * 40), cue.y - dy / d * (14 + pw * 40)); g.lineTo(cue.x - dx / d * (150 + pw * 40), cue.y - dy / d * (150 + pw * 40)); g.stroke();
          g.fillStyle = '#222'; g.fillRect(40, 352, 200, 10); g.fillStyle = pw > 0.8 ? '#ef4444' : '#4ade80'; g.fillRect(40, 352, 200 * pw, 10);
        }
        this.txt(g, `Tiros: ${S.shots}   ·   Bolas: ${S.balls.filter(b => !b.cue && !b.in).length}`, 320, 24, 15, '#fde68a');
        if (S.msg) this.txt(g, S.msg, 320, 200, 22, '#fff');
        this.hint('Arrastra desde cualquier punto hacia atrás y suelta para golpear la blanca. Mete todas las bolas antes de quedarte sin tiros.');
      },

      /* ---------- DARDOS ---------- */
      init_darts(o) { return { n: 0, score: 0, hits: [], t: Math.random() * 9, last: '', wait: 0, bet: o.bet, spd: 1 + (o.bet > 100 ? 0.3 : 0) + (o.bet > 200 ? 0.3 : 0) }; },
      upd_darts(dt, S) {
        S.t += dt * S.spd;
        S.cx = 320 + Math.sin(S.t * 1.9) * 120 + Math.sin(S.t * 3.7) * 30; S.cy = 195 + Math.cos(S.t * 1.4) * 105 + Math.sin(S.t * 2.9) * 25;
        if (S.wait > 0) { S.wait -= dt; if (S.wait <= 0 && S.n >= 3) { const w = S.score >= 140 ? 4 : (S.score >= 100 ? 2 : 0); this.end({ win: w > 0, mult: w, bet: S.bet, score: S.score }); } return; }
        if (this.ptr.jd || this.actJ) {
          const dx = S.cx - 320, dy = S.cy - 195, d = Math.hypot(dx, dy), R = 150; let pts = 0;
          if (d < 7) pts = 50; else if (d < 16) pts = 25; else if (d <= R) {
            const seq = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
            let a = Math.atan2(dy, dx) + Math.PI / 2 + Math.PI / 20; a = ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
            pts = seq[Math.floor(a / (Math.PI / 10)) % 20]; if (d > R * 0.53 && d < R * 0.62) pts *= 3; else if (d > R * 0.9) pts *= 2;
          }
          S.hits.push({ x: S.cx, y: S.cy }); S.score += pts; S.n++; S.last = pts ? `+${pts}` : 'Fuera'; S.wait = S.n >= 3 ? 1.4 : 0.55;
          AudioEngine.playOneShot(pts ? 420 : 160, 'square', 0.08, 0.06, 200);
        }
      },
      drw_darts(g, S) {
        g.fillStyle = '#1c1210'; g.fillRect(0, 0, 640, 380);
        const cx = 320, cy = 195, R = 150, seq = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
        g.fillStyle = '#111'; g.beginPath(); g.arc(cx, cy, R + 16, 0, 7); g.fill();
        for (let i = 0; i < 20; i++) {
          const a0 = -Math.PI / 2 - Math.PI / 20 + i * Math.PI / 10, a1 = a0 + Math.PI / 10, dark = i % 2 === 0;
          [[R, dark ? '#1f2937' : '#f5e9c8'], [R * 0.9, i % 2 ? '#16a34a' : '#dc2626'], [R * 0.62, dark ? '#1f2937' : '#f5e9c8'], [R * 0.53, i % 2 ? '#16a34a' : '#dc2626'], [R * 0.4 > 0 ? R * 0.53 - 0.01 : 0, dark ? '#1f2937' : '#f5e9c8']].forEach(([rr, col], k) => { if (k === 4) return; g.fillStyle = col; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, rr, a0, a1); g.closePath(); g.fill(); });
          const mid = (a0 + a1) / 2; this.txt(g, seq[i], cx + Math.cos(mid) * (R + 9), cy + Math.sin(mid) * (R + 9) + 4, 11, '#fde68a');
        }
        for (let i = 0; i < 20; i++) { const a0 = -Math.PI / 2 - Math.PI / 20 + i * Math.PI / 10; g.fillStyle = (i % 2) ? '#f5e9c8' : '#1f2937'; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R * 0.53, a0, a0 + Math.PI / 10); g.closePath(); g.fill(); }
        g.fillStyle = '#16a34a'; g.beginPath(); g.arc(cx, cy, 16, 0, 7); g.fill(); g.fillStyle = '#dc2626'; g.beginPath(); g.arc(cx, cy, 7, 0, 7); g.fill();
        if (MGI.ok('mg_darts')) g.drawImage(MGI.mg_darts, cx - R - 16, cy - R - 16, (R + 16) * 2, (R + 16) * 2);
        S.hits.forEach(h => { g.fillStyle = '#fbbf24'; g.beginPath(); g.arc(h.x, h.y, 4, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1; g.beginPath(); g.moveTo(h.x, h.y); g.lineTo(h.x + 12, h.y - 12); g.stroke(); });
        if (S.n < 3 || S.wait > 0.6) { g.strokeStyle = '#38bdf8'; g.lineWidth = 2; g.beginPath(); g.arc(S.cx, S.cy, 10, 0, 7); g.moveTo(S.cx - 16, S.cy); g.lineTo(S.cx + 16, S.cy); g.moveTo(S.cx, S.cy - 16); g.lineTo(S.cx, S.cy + 16); g.stroke(); }
        this.txt(g, `Dardos: ${3 - S.n}   Puntos: ${S.score}   (100 = ×2 · 140 = ×4)`, 320, 24, 15, '#fde68a');
        if (S.last) this.txt(g, S.last, 560, 80, 30, '#fff');
        this.hint('Toca/clic o ESPACIO para lanzar cuando la mira esté en el sitio.');
      },

      /* ---------- PULSO ---------- */
      init_pulso(o) { return { pos: 0.5, t: 0, time: 14, opp: o.bet >= 300 ? 0.34 : (o.bet >= 150 ? 0.27 : 0.2), bet: o.bet, done: 0, tap: 0 }; },
      upd_pulso(dt, S) {
        if (S.done) { S.done -= dt; if (S.done <= 0) this.end({ win: S.win, bet: S.bet }); return; }
        S.time -= dt; S.t += dt;
        if (this.ptr.jd || this.actJ) { S.pos += 0.052; S.tap = 0.12; AudioEngine.playOneShot(220 + S.pos * 200, 'triangle', 0.03, 0.05); }
        S.tap -= dt;
        S.pos -= (S.opp + 0.07 * Math.sin(S.t * 3) + 0.05 * (S.pos - 0.5)) * dt * 1.4;
        if (S.pos >= 1) { S.win = true; S.done = 1.2; S.msg = '¡LE HAS TUMBADO EL BRAZO!'; }
        else if (S.pos <= 0 || S.time <= 0) { S.win = false; S.done = 1.2; S.msg = 'Te ha aplastado la mano...'; }
      },
      drw_pulso(g, S) {
        g.fillStyle = '#26170d'; g.fillRect(0, 0, 640, 380); if (MGI.ok('mg_pulso')) g.drawImage(MGI.mg_pulso, 0, 0, 640, 380); else { g.fillStyle = '#6b4423'; g.fillRect(40, 250, 560, 50); }
        const x = 40 + S.pos * 560;
        g.fillStyle = '#e4b48a'; g.save(); g.translate(320, 230); g.rotate((S.pos - 0.5) * -1.2); g.fillRect(-120, -14, 240, 28); g.fillStyle = '#2563eb'; g.fillRect(-120, -14, 70, 28); g.fillStyle = '#dc2626'; g.fillRect(50, -14, 70, 28); g.beginPath(); g.arc(0, 0, 20, 0, 7); g.fill(); g.restore();
        g.fillStyle = '#111'; g.fillRect(40, 60, 560, 26); g.fillStyle = S.pos > 0.5 ? '#22c55e' : '#ef4444'; g.fillRect(40, 60, 560 * S.pos, 26); g.fillStyle = '#fff'; g.fillRect(x - 3, 54, 6, 38);
        this.txt(g, `TIEMPO ${Math.max(0, Math.ceil(S.time))}`, 320, 40, 16, '#fde68a'); this.txt(g, 'TÚ', 70, 120, 14, '#93c5fd'); this.txt(g, 'EL CAMIONERO', 540, 120, 14, '#fca5a5');
        if (SPR.ok('camionero_pulso')) { g.globalAlpha = 0.9; g.drawImage(SPR.camionero_pulso, 440, 130, 150, 150); g.globalAlpha = 1; }
        if (S.msg) this.txt(g, S.msg, 320, 340, 22, '#fff');
        this.hint('¡Machaca el toque / ESPACIO lo más rápido que puedas!');
      },

      /* ---------- TRAGAPERRAS ---------- */
      init_slots(o) { return { reels: [{ p: 0, s: 8, stop: false, tgt: 0 }, { p: 2, s: 10, stop: false, tgt: 0 }, { p: 4, s: 12, stop: false, tgt: 0 }], i: 0, phase: 'idle', bet: o.bet, msg: 'Pulsa para jugar', net: 0, wait: 0 }; },
      SYM: ['🍒', '🍋', '🔔', '🍺', '⭐', '7️⃣'],
      upd_slots(dt, S) {
        const N = 6;
        S.reels.forEach(r => { if (!r.stop) r.p = (r.p + r.s * dt) % N; else r.p += (r.tgt - r.p) * Math.min(1, dt * 18); });
        const press = this.ptr.jd || this.actJ;
        if (S.phase === 'idle' && press) {
          if (Game.player.pelas < S.bet) { S.msg = 'No te llega la pasta'; return; }
          Game.player.pelas -= S.bet; S.net -= S.bet; Game.updateHud();
          S.phase = 'spin'; S.i = 0; S.reels.forEach((r, k) => { r.stop = false; r.s = 7 + k * 2 + Math.random() * 3; }); S.msg = 'Para cada rodillo con el toque';
        } else if (S.phase === 'spin' && press) {
          const r = S.reels[S.i]; r.stop = true; r.tgt = Math.round(r.p) % N + (Math.round(r.p) >= N ? 0 : 0); r.p = r.p % N; if (r.tgt - r.p < -N / 2) r.tgt += N;
          S.i++; AudioEngine.playOneShot(300 + S.i * 90, 'square', 0.07, 0.06);
          if (S.i >= 3) { S.phase = 'eval'; S.wait = 0.7; }
        } else if (S.phase === 'eval') {
          S.wait -= dt;
          if (S.wait <= 0) {
            const sy = S.reels.map(r => ((Math.round(r.tgt) % N) + N) % N); let mult = 0;
            if (sy[0] === sy[1] && sy[1] === sy[2]) mult = [6, 8, 15, 10, 30, 80][sy[0]];
            else { const ch = sy.filter(v => v === 0).length; if (ch === 2) mult = 2; else if (ch === 1) mult = 1; }
            const gain = S.bet * mult; Game.player.pelas += gain; S.net += gain; Game.updateHud(); Game.stat('tragaperras');
            S.msg = mult ? `¡PREMIO ×${mult}!  +${gain} PTA` : 'Nada. Otra vez...'; if (mult >= 6) { AudioEngine.playCash(); Game.stat('slotsPremio'); }
            S.phase = 'idle';
          }
        }
      },
      drw_slots(g, S) {
        g.fillStyle = '#240b0b'; g.fillRect(0, 0, 640, 380); if (MGI.ok('mg_neon')) g.drawImage(MGI.mg_neon, 0, 0, 640, 380); g.fillStyle = '#7f1d1d'; g.fillRect(100, 40, 440, 260); g.strokeStyle = '#fbbf24'; g.lineWidth = 6; g.strokeRect(100, 40, 440, 260);
        g.fillStyle = '#0b0b0b'; g.fillRect(130, 80, 380, 150);
        S.reels.forEach((r, k) => {
          const cx = 190 + k * 130; g.save(); g.beginPath(); g.rect(cx - 55, 80, 110, 150); g.clip(); g.fillStyle = '#fafaf4'; g.fillRect(cx - 55, 80, 110, 150);
          for (let o = -2; o <= 2; o++) { const base = Math.floor(r.p) + o, frac = r.p - Math.floor(r.p); const sy = ((base % 6) + 6) % 6; const sk = ['cereza', 'limon', 'campana', 'naranja', 'bar', 'siete'][sy], sim = MGI['sym_' + sk]; if (MGI.ok('sym_' + sk)) g.drawImage(sim, cx - 36, 155 + (o - frac) * 62 - 31, 72, 62); else { g.font = '54px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#000'; g.fillText(this.SYM[sy], cx, 155 + (o - frac) * 62 + 14); } }
          g.restore();
        });
        g.strokeStyle = '#ef4444'; g.lineWidth = 2; g.beginPath(); g.moveTo(125, 155); g.lineTo(515, 155); g.stroke();
        this.txt(g, S.msg, 320, 270, 17, '#fde68a'); this.txt(g, `Apuesta ${S.bet} PTA · Saldo ${Game.player.pelas} · Balance ${S.net >= 0 ? '+' : ''}${S.net}`, 320, 340, 14, '#e7e5e4');
        this.hint('Toca/ESPACIO: gira. Luego toca 3 veces para parar cada rodillo. 3 iguales = premio, cerezas = devolución. Sal cuando quieras.');
      },

      /* ---------- CAJA FUERTE ---------- */
      init_safe(o) { const W = Game.hasItem('taladro') ? 58 : 36; return { k: 0, a: 0, dir: 1, tgt: [], W, alarm: 0, time: Game.hasItem('taladro') ? 34 : 25, locked: 0, flash: 0, over: 0, b: o.b }; },
      upd_safe(dt, S) {
        if (!S.tgt.length) for (let i = 0; i < 3; i++) S.tgt.push(Math.random() * 360);
        if (S.over) { S.over -= dt; if (S.over <= 0) this.end({ win: S.win, b: S.b }); return; }
        S.time -= dt; S.flash -= dt;
        const spd = 130 + S.locked * 55; S.a = (S.a + S.dir * spd * dt + 360) % 360;
        const angD = (a, b) => { let d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
        if (this.ptr.jd || this.actJ) {
          if (angD(S.a, S.tgt[S.locked]) <= S.W / 2) { S.locked++; S.dir *= -1; S.flash = 0.25; AudioEngine.playOneShot(700 + S.locked * 150, 'triangle', 0.1, 0.08); if (S.locked >= 3) { S.win = true; S.over = 1.0; S.msg = '¡CLIC! CAJA ABIERTA'; } }
          else { S.alarm += 0.34; S.flash = -0.3; AudioEngine.playOneShot(140, 'sawtooth', 0.15, 0.08); }
        }
        if (!S.over && (S.alarm >= 1 || S.time <= 0)) { S.win = false; S.over = 1.1; S.msg = S.alarm >= 1 ? '¡SALTA LA ALARMA!' : 'Se acabó el tiempo'; }
      },
      drw_safe(g, S) {
        g.fillStyle = '#10151c'; g.fillRect(0, 0, 640, 380); if (MGI.ok('mg_safe')) { const im = MGI.mg_safe, sc = 380 / im.naturalHeight; g.globalAlpha = 0.5; g.drawImage(im, 320 - im.naturalWidth * sc / 2, 0, im.naturalWidth * sc, 380); g.globalAlpha = 1; } const cx = 320, cy = 195, R = 140;
        g.fillStyle = '#374151'; g.beginPath(); g.arc(cx, cy, R + 14, 0, 7); g.fill(); g.fillStyle = '#1f2937'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
        for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30; g.strokeStyle = '#9ca3af'; g.lineWidth = i % 5 ? 1 : 3; g.beginPath(); g.moveTo(cx + Math.cos(a) * (R - (i % 5 ? 8 : 16)), cy + Math.sin(a) * (R - (i % 5 ? 8 : 16))); g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.stroke(); }
        if (S.tgt.length && S.locked < 3) { const t = S.tgt[S.locked] * Math.PI / 180, w = S.W * Math.PI / 360; g.strokeStyle = 'rgba(74,222,128,.9)'; g.lineWidth = 14; g.beginPath(); g.arc(cx, cy, R - 22, t - w, t + w); g.stroke(); }
        for (let i = 0; i < S.locked; i++) { g.fillStyle = '#22c55e'; g.beginPath(); g.arc(cx - 40 + i * 40, cy + 10, 10, 0, 7); g.fill(); }
        const a = S.a * Math.PI / 180; g.strokeStyle = S.flash > 0 ? '#22c55e' : (S.flash < 0 ? '#ef4444' : '#fbbf24'); g.lineWidth = 5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * (R - 6), cy + Math.sin(a) * (R - 6)); g.stroke();
        g.fillStyle = '#d1d5db'; g.beginPath(); g.arc(cx, cy, 14, 0, 7); g.fill();
        g.fillStyle = '#111'; g.fillRect(40, 345, 200, 14); g.fillStyle = '#ef4444'; g.fillRect(40, 345, 200 * Math.min(1, S.alarm), 14); this.txt(g, 'ALARMA', 40, 338, 11, '#fca5a5', 'left');
        this.txt(g, `Tiempo ${Math.max(0, Math.ceil(S.time))}s`, 560, 358, 14, '#fde68a'); this.txt(g, `Tambor ${Math.min(3, S.locked + 1)}/3${Game.hasItem('taladro') ? ' · 🪛 taladro' : ''}`, 320, 30, 16, '#fde68a');
        if (S.msg) this.txt(g, S.msg, 320, 195 + R + 24, 20, '#fff');
        this.hint('Toca/ESPACIO justo cuando la aguja pase por la zona verde. Cada fallo sube la alarma.');
      },

      /* ---------- CAJA DE LA FARMACIA ---------- */
      init_till(o) { const ch = Game.getChar().stats.chuleria; return { m: 0.2, v: 0, z: 0.5, zt: 0.5, zT: 0, zh: 0.24 + ch * 0.018, prog: 0.1, alarm: 0, time: 22, over: 0, b: o.b }; },
      upd_till(dt, S) {
        if (S.over) { S.over -= dt; if (S.over <= 0) this.end({ win: S.win, b: S.b }); return; }
        S.time -= dt; S.zT -= dt; if (S.zT <= 0) { S.zT = 0.9 + Math.random() * 0.9; S.zt = 0.15 + Math.random() * 0.7; }
        S.z += (S.zt - S.z) * Math.min(1, dt * 2.2);
        const hold = this.ptr.down || this.act; S.v += (hold ? 2.4 : -2.2) * dt; S.v *= Math.pow(0.9, dt * 10); S.m += S.v * dt; if (S.m < 0) { S.m = 0; S.v = 0; } if (S.m > 1) { S.m = 1; S.v = 0; }
        const inz = Math.abs(S.m - S.z) < S.zh / 2;
        S.prog += (inz ? 0.24 : -0.16) * dt; S.alarm += (inz ? -0.05 : 0.13) * dt; S.prog = Math.max(0, S.prog); S.alarm = Math.max(0, S.alarm); S.inz = inz;
        if (S.prog >= 1) { S.win = true; S.over = 1; S.msg = '¡Abre la caja y te da todo!'; }
        else if (S.alarm >= 1 || S.time <= 0) { S.win = false; S.over = 1; S.msg = S.alarm >= 1 ? '¡El mancebo ha llamado a la pasma!' : 'Se te acaba el tiempo'; }
      },
      drw_till(g, S) {
        g.fillStyle = '#0f1d1a'; g.fillRect(0, 0, 640, 380); if (MGI.ok('mg_till')) { g.drawImage(MGI.mg_till, 440, 90, 190, 190 * MGI.mg_till.naturalHeight / MGI.mg_till.naturalWidth); g.drawImage(MGI.mg_till, 10, 90, 190, 190 * MGI.mg_till.naturalHeight / MGI.mg_till.naturalWidth); } g.fillStyle = '#14352c'; g.fillRect(200, 30, 240, 320);
        const top = 50, hh = 280; g.fillStyle = '#0b0b0b'; g.fillRect(290, top, 60, hh);
        g.fillStyle = 'rgba(34,197,94,.55)'; g.fillRect(290, top + (1 - S.z - S.zh / 2) * hh, 60, S.zh * hh);
        g.fillStyle = S.inz ? '#4ade80' : '#fbbf24'; g.fillRect(284, top + (1 - S.m) * hh - 6, 72, 12);
        g.fillStyle = '#111'; g.fillRect(380, top, 18, hh); g.fillStyle = '#22c55e'; g.fillRect(380, top + hh * (1 - Math.min(1, S.prog)), 18, hh * Math.min(1, S.prog));
        g.fillStyle = '#111'; g.fillRect(242, top, 18, hh); g.fillStyle = '#ef4444'; g.fillRect(242, top + hh * (1 - Math.min(1, S.alarm)), 18, hh * Math.min(1, S.alarm));
        this.txt(g, 'ALARMA', 251, 345, 10, '#fca5a5'); this.txt(g, 'BOTÍN', 389, 345, 10, '#86efac'); this.txt(g, `Tiempo ${Math.max(0, Math.ceil(S.time))}s`, 320, 24, 15, '#fde68a');
        if (SPR.ok('mancebo_farmacia')) g.drawImage(SPR.mancebo_farmacia, 470, 120, 110, 116);
        if (S.msg) this.txt(g, S.msg, 320, 200, 20, '#fff');
        this.hint('Mantén pulsado (o ESPACIO) para subir la mira, suelta para bajar. Mantenla en la zona verde para intimidar sin que salte la alarma.');
      }
    };

    /* ===== MINIJUEGOS v2: render pulido + PUENTE ===== */
    Object.assign(MG, {
      FONT: '"Chakra Petch", sans-serif',
      rr(g, x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); },
      panel(g, x, y, w, h, r = 8) {
        const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, 'rgba(40,30,22,.94)'); gr.addColorStop(1, 'rgba(11,8,6,.94)');
        this.rr(g, x, y, w, h, r); g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(251,191,36,.6)'; g.lineWidth = 1.5; g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 1; this.rr(g, x + 2, y + 2, w - 4, h - 4, Math.max(1, r - 1)); g.stroke();
      },
      bar(g, x, y, w, h, v, c1, c2) {
        v = Math.max(0, Math.min(1, v)); this.rr(g, x, y, w, h, h / 2); g.fillStyle = '#06080a'; g.fill();
        if (v > 0.001) {
          const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, c1); gr.addColorStop(1, c2);
          g.save(); this.rr(g, x + 1, y + 1, w - 2, h - 2, h / 2); g.clip(); g.fillStyle = gr; g.fillRect(x + 1, y + 1, (w - 2) * v, h - 2);
          g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x + 1, y + 1, (w - 2) * v, (h - 2) * 0.45); g.restore();
        }
        g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 1; this.rr(g, x, y, w, h, h / 2); g.stroke();
      },
      vig(g, a = 0.62) { const gr = g.createRadialGradient(320, 190, 130, 320, 190, 430); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`); g.fillStyle = gr; g.fillRect(0, 0, 640, 380); },
      gtxt(g, t, x, y, size, col = '#fff', al = 'center', glow) {
        g.save(); g.font = `bold ${size}px ${this.FONT}`; g.textAlign = al; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
        g.lineWidth = Math.max(2.5, size / 5); g.strokeStyle = 'rgba(0,0,0,.8)'; g.strokeText(t, x, y);
        if (glow) { g.shadowColor = glow; g.shadowBlur = 14; } g.fillStyle = col; g.fillText(t, x, y); g.restore();
      },
      now() { return performance.now() / 1000; },
      spark(S, x, y, n, col) { S.sp = S.sp || []; for (let i = 0; i < n; i++) S.sp.push({ x, y, vx: (Math.random() - 0.5) * 280, vy: -Math.random() * 240, l: 0.4 + Math.random() * 0.5, c: col }); },
      stepSpark(S, dt) { if (!S.sp) return; S.sp.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.l -= dt; }); S.sp = S.sp.filter(p => p.l > 0); },
      drawSpark(g, S) { (S.sp || []).forEach(p => { g.globalAlpha = Math.min(1, p.l * 2); g.fillStyle = p.c; g.shadowColor = p.c; g.shadowBlur = 8; g.fillRect(p.x, p.y, 3, 3); }); g.globalAlpha = 1; g.shadowBlur = 0; },
      hud(g, left, right) { this.panel(g, 150, 6, 340, 28, 8); this.gtxt(g, left, 320, 26, 14, '#fde68a'); },

      /* ---------- BILLAR ---------- */
      drw_pool(g, S) {
        if (MGI.ok('mg_pool')) g.drawImage(MGI.mg_pool, 0, 0, 640, 380); else { g.fillStyle = '#146c43'; g.fillRect(0, 0, 640, 380); }
        const r = S.r;
        S.balls.forEach(b => {
          if (b.in) return;
          g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(b.x + 3, b.y + 5, r * 0.98, r * 0.7, 0, 0, 7); g.fill();
          const idx = b.cue ? 0 : b.n;
          if (MGI.ok('mg_bolas')) { const im = MGI.mg_bolas, c = idx % 4, rw = Math.floor(idx / 4); g.drawImage(im, c * 128, rw * 128, 128, 128, b.x - r - 1, b.y - r - 1, (r + 1) * 2, (r + 1) * 2); }
          else { g.fillStyle = b.c; g.beginPath(); g.arc(b.x, b.y, r, 0, 7); g.fill(); }
          const gr = g.createRadialGradient(b.x - 3, b.y - 4, 1, b.x, b.y, r); gr.addColorStop(0, 'rgba(255,255,255,.6)'); gr.addColorStop(0.3, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.3)');
          g.fillStyle = gr; g.beginPath(); g.arc(b.x, b.y, r, 0, 7); g.fill();
        });
        const cue = S.balls[0];
        if (S.drag && !cue.in) {
          const dx = cue.x - S.drag.x, dy = cue.y - S.drag.y, d = Math.hypot(dx, dy) || 1, pw = Math.min(1, d / 150), ux = dx / d, uy = dy / d;
          g.save(); g.setLineDash([5, 7]); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.beginPath(); g.moveTo(cue.x + ux * r, cue.y + uy * r); g.lineTo(cue.x + ux * 230, cue.y + uy * 230); g.stroke(); g.setLineDash([]);
          g.strokeStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(cue.x + ux * 230, cue.y + uy * 230, r, 0, 7); g.stroke(); g.restore();
          const back = 14 + pw * 46, sx = cue.x - ux * back, sy = cue.y - uy * back, ex = cue.x - ux * (back + 190), ey = cue.y - uy * (back + 190);
          const gs = g.createLinearGradient(sx, sy, ex, ey); gs.addColorStop(0, '#f7e2b0'); gs.addColorStop(0.1, '#e2a860'); gs.addColorStop(0.6, '#8a5428'); gs.addColorStop(1, '#2b1708');
          g.lineCap = 'round'; g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 7; g.beginPath(); g.moveTo(sx + 2, sy + 5); g.lineTo(ex + 2, ey + 5); g.stroke();
          g.strokeStyle = gs; g.lineWidth = 5; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke();
          g.strokeStyle = '#7dd3fc'; g.lineWidth = 5; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx - ux * 5, sy - uy * 5); g.stroke(); g.lineCap = 'butt';
          this.bar(g, 40, 352, 200, 12, pw, '#4ade80', '#ef4444'); this.gtxt(g, 'POTENCIA', 248, 363, 10, '#d6d3d1', 'left');
        }
        this.hud(g, `TIROS ${S.shots}  ·  BOLAS ${S.balls.filter(b => !b.cue && !b.in).length}`);
        if (S.msg) this.gtxt(g, S.msg, 320, 205, 26, '#fff', 'center', '#fbbf24');
        this.vig(g, 0.5);
        this.hint('Arrastra desde cualquier punto hacia atrás y suelta para golpear la blanca. Mete todas las bolas antes de quedarte sin tiros.');
      },

      /* ---------- DARDOS ---------- */
      dart(g, x, y, col) {
        g.save(); g.translate(x, y); g.rotate(-0.9);
        g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(2, 3); g.lineTo(34, 3); g.stroke();
        g.strokeStyle = '#cbd5e1'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(9, 0); g.stroke();
        g.strokeStyle = '#475569'; g.lineWidth = 4; g.beginPath(); g.moveTo(9, 0); g.lineTo(22, 0); g.stroke();
        g.fillStyle = col; g.beginPath(); g.moveTo(21, 0); g.lineTo(34, -6); g.lineTo(36, 0); g.lineTo(34, 6); g.closePath(); g.fill();
        g.restore();
      },
      drw_darts(g, S) {
        const cx = 320, cy = 195, R = 150, t = this.now();
        const bg = g.createRadialGradient(320, 60, 20, 320, 200, 400); bg.addColorStop(0, '#4a3524'); bg.addColorStop(1, '#0b0706'); g.fillStyle = bg; g.fillRect(0, 0, 640, 380);
        g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 1;
        for (let y = 0; y < 380; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(640, y); g.stroke(); for (let x = ((y / 22) % 2) * 32; x < 640; x += 64) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 22); g.stroke(); } }
        g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.arc(cx + 7, cy + 10, R + 24, 0, 7); g.fill();
        g.fillStyle = '#2a1a10'; g.beginPath(); g.arc(cx, cy, R + 22, 0, 7); g.fill(); g.strokeStyle = '#6b4423'; g.lineWidth = 3; g.stroke();
        if (MGI.ok('mg_darts')) g.drawImage(MGI.mg_darts, cx - R - 16, cy - R - 16, (R + 16) * 2, (R + 16) * 2);
        const lg = g.createRadialGradient(cx, cy - 40, 10, cx, cy, 230); lg.addColorStop(0, 'rgba(255,230,170,.18)'); lg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = lg; g.fillRect(0, 0, 640, 380);
        S.hits.forEach((h, i) => this.dart(g, h.x, h.y, ['#ef4444', '#3b82f6', '#facc15'][i % 3]));
        if (S.n < 3 || S.wait > 0.6) {
          g.save(); g.shadowColor = '#22d3ee'; g.shadowBlur = 12; g.strokeStyle = '#67e8f9'; g.lineWidth = 2;
          g.beginPath(); g.arc(S.cx, S.cy, 11 + Math.sin(t * 9) * 1.5, 0, 7); g.moveTo(S.cx - 20, S.cy); g.lineTo(S.cx - 6, S.cy); g.moveTo(S.cx + 6, S.cy); g.lineTo(S.cx + 20, S.cy); g.moveTo(S.cx, S.cy - 20); g.lineTo(S.cx, S.cy - 6); g.moveTo(S.cx, S.cy + 6); g.lineTo(S.cx, S.cy + 20); g.stroke(); g.restore();
        }
        this.panel(g, 150, 6, 340, 34, 8);
        for (let i = 0; i < 3; i++) { g.globalAlpha = i < 3 - S.n ? 1 : 0.22; this.dart(g, 170 + i * 30, 31, ['#ef4444', '#3b82f6', '#facc15'][i]); } g.globalAlpha = 1;
        this.gtxt(g, `PUNTOS ${S.score}`, 290, 29, 17, '#fde68a', 'left'); this.gtxt(g, '100 = ×2 · 140 = ×4', 478, 28, 10, '#a8a29e', 'right');
        if (S.last) this.gtxt(g, S.last, 560, 90, 34, S.last === 'Fuera' ? '#fca5a5' : '#86efac', 'center', '#000');
        this.vig(g, 0.55);
        this.hint('Toca/clic o ESPACIO para lanzar cuando la mira esté en el sitio.');
      },

      /* ---------- PULSO ---------- */
      arm(g, ex, ey, hx, hy, skin, sleeve, w0, w1, hairy) {
        const ang = Math.atan2(hy - ey, hx - ex), len = Math.hypot(hx - ex, hy - ey), nx = -Math.sin(ang), ny = Math.cos(ang);
        g.save(); g.lineCap = 'round';
        g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = w0 + 4; g.beginPath(); g.moveTo(ex + 3, ey + 7); g.lineTo(hx + 3, hy + 7); g.stroke();
        const gr = g.createLinearGradient(ex + nx * w0 / 2, ey + ny * w0 / 2, ex - nx * w0 / 2, ey - ny * w0 / 2); gr.addColorStop(0, skin[0]); gr.addColorStop(0.5, skin[1]); gr.addColorStop(1, skin[2]);
        g.strokeStyle = gr; g.lineWidth = w0; g.beginPath(); g.moveTo(ex, ey); g.lineTo(hx, hy); g.stroke();
        g.strokeStyle = sleeve; g.lineWidth = w0 + 6; g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex + (hx - ex) * 0.38, ey + (hy - ey) * 0.38); g.stroke();
        g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(ex + (hx - ex) * 0.38 + nx * (w0 / 2 + 3), ey + (hy - ey) * 0.38 + ny * (w0 / 2 + 3)); g.lineTo(ex + (hx - ex) * 0.38 - nx * (w0 / 2 + 3), ey + (hy - ey) * 0.38 - ny * (w0 / 2 + 3)); g.stroke();
        if (hairy) { g.strokeStyle = 'rgba(40,25,15,.55)'; g.lineWidth = 1; for (let i = 0; i < 26; i++) { const f = 0.42 + (i / 26) * 0.5, px = ex + (hx - ex) * f + nx * ((i % 5) - 2) * 3, py = ey + (hy - ey) * f + ny * ((i % 5) - 2) * 3; g.beginPath(); g.moveTo(px, py); g.lineTo(px + 3, py - 2); g.stroke(); } }
        g.restore();
      },
      drw_pulso(g, S) {
        const t = this.now();
        g.fillStyle = '#1a0f08'; g.fillRect(0, 0, 640, 380); if (MGI.ok('mg_pulso')) g.drawImage(MGI.mg_pulso, 0, 0, 640, 380);
        g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, 0, 640, 380);
        const hx = 320 + (S.pos - 0.5) * 190, hy = 240 + Math.abs(S.pos - 0.5) * 26 + (S.tap > 0 ? 3 : 0), sh = (S.tap > 0 ? (Math.random() - 0.5) * 2 : 0);
        const skinA = ['#f0c9a0', '#d8a577', '#a8764d'], skinB = ['#e0b088', '#c08a5c', '#855a36'];
        this.arm(g, 120, 300, hx - 14 + sh, hy, skinA, '#2563eb', 40, 34, false);
        this.arm(g, 520, 300, hx + 14 - sh, hy, skinB, '#b91c1c', 52, 44, true);
        const hg = g.createRadialGradient(hx - 6, hy - 8, 3, hx, hy, 34); hg.addColorStop(0, '#e7bf98'); hg.addColorStop(1, '#a36d44');
        g.fillStyle = hg; g.beginPath(); g.ellipse(hx, hy, 33, 26, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(60,30,10,.55)'; g.lineWidth = 2; g.stroke();
        g.strokeStyle = 'rgba(60,30,10,.5)'; g.lineWidth = 2; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(hx - 14, hy + i * 8); g.lineTo(hx + 14, hy + i * 8); g.stroke(); }
        if (S.tap > 0) { g.save(); g.shadowColor = '#fde047'; g.shadowBlur = 16; g.fillStyle = '#fde047'; for (let i = 0; i < 6; i++) { const a = t * 20 + i * 1.05; g.fillRect(hx + Math.cos(a) * 36, hy + Math.sin(a) * 28, 3, 3); } g.restore(); }
        this.panel(g, 20, 8, 600, 62, 10);
        this.gtxt(g, 'TÚ', 44, 30, 13, '#93c5fd', 'left'); this.gtxt(g, 'EL CAMIONERO', 596, 30, 13, '#fca5a5', 'right'); this.gtxt(g, `${Math.max(0, Math.ceil(S.time))}s`, 320, 28, 16, '#fde68a');
        const bx = 40, bw = 560; this.rr(g, bx, 40, bw, 20, 10); g.fillStyle = '#06080a'; g.fill();
        g.save(); this.rr(g, bx + 1, 41, bw - 2, 18, 9); g.clip();
        const lg = g.createLinearGradient(bx, 0, bx + bw, 0); lg.addColorStop(0, '#2563eb'); lg.addColorStop(1, '#60a5fa'); g.fillStyle = lg; g.fillRect(bx, 41, bw * S.pos, 18);
        const rg = g.createLinearGradient(bx, 0, bx + bw, 0); rg.addColorStop(0, '#f87171'); rg.addColorStop(1, '#991b1b'); g.fillStyle = rg; g.fillRect(bx + bw * S.pos, 41, bw * (1 - S.pos), 18);
        g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(bx, 41, bw, 8); g.restore();
        g.fillStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 8; this.rr(g, bx + bw * S.pos - 3, 36, 6, 28, 3); g.fill(); g.shadowBlur = 0;
        if (SPR.ok('camionero_pulso')) { g.save(); this.rr(g, 478, 92, 130, 130, 10); g.clip(); g.drawImage(SPR.camionero_pulso, 478, 92, 130, 130); g.restore(); g.strokeStyle = '#b45309'; g.lineWidth = 2; this.rr(g, 478, 92, 130, 130, 10); g.stroke(); }
        if (S.msg) this.gtxt(g, S.msg, 320, 350, 24, '#fff', 'center', '#fbbf24');
        this.vig(g, 0.5);
        this.hint('¡Machaca el toque / ESPACIO lo más rápido que puedas!');
      },

      /* ---------- TRAGAPERRAS ---------- */
      drw_slots(g, S) {
        const t = this.now(), spinning = S.phase === 'spin';
        g.fillStyle = '#0a0508'; g.fillRect(0, 0, 640, 380); if (MGI.ok('mg_neon')) { g.globalAlpha = 0.8; g.drawImage(MGI.mg_neon, 0, 0, 640, 380); g.globalAlpha = 1; }
        // cabinet
        const cab = g.createLinearGradient(90, 0, 550, 0); cab.addColorStop(0, '#5b0f14'); cab.addColorStop(0.5, '#b91c1c'); cab.addColorStop(1, '#5b0f14');
        this.rr(g, 92, 30, 456, 290, 18); g.fillStyle = cab; g.fill(); g.strokeStyle = '#e5e7eb'; g.lineWidth = 4; g.stroke(); g.strokeStyle = '#6b7280'; g.lineWidth = 2; this.rr(g, 98, 36, 444, 278, 14); g.stroke();
        // marquee bulbs
        this.rr(g, 150, 38, 340, 34, 10); g.fillStyle = '#1a0507'; g.fill();
        this.gtxt(g, 'EL CHATO · 1984', 320, 62, 19, '#fde047', 'center', '#f59e0b');
        for (let i = 0; i < 16; i++) { const on = ((i + Math.floor(t * (spinning ? 12 : 4))) % 3) === 0, bx = 156 + i * 21.2; g.fillStyle = on ? '#fef08a' : '#78350f'; if (on) { g.shadowColor = '#fde047'; g.shadowBlur = 10; } g.beginPath(); g.arc(bx, 44, 3, 0, 7); g.arc(bx, 68, 3, 0, 7); g.fill(); g.shadowBlur = 0; }
        // reel window
        this.rr(g, 124, 80, 392, 156, 10); g.fillStyle = '#050505'; g.fill();
        const sk = ['cereza', 'limon', 'campana', 'naranja', 'bar', 'siete'];
        S.reels.forEach((r, k) => {
          const cx = 190 + k * 130; g.save(); this.rr(g, cx - 58, 84, 116, 148, 6); g.clip();
          const rg = g.createLinearGradient(0, 84, 0, 232); rg.addColorStop(0, '#d6d3d1'); rg.addColorStop(0.5, '#fafaf9'); rg.addColorStop(1, '#d6d3d1'); g.fillStyle = rg; g.fillRect(cx - 58, 84, 116, 148);
          const moving = spinning && !r.stop;
          for (let o = -2; o <= 2; o++) {
            const base = Math.floor(r.p) + o, frac = r.p - Math.floor(r.p), sy = ((base % 6) + 6) % 6, yy = 158 + (o - frac) * 64, im = MGI['sym_' + sk[sy]];
            if (MGI.ok('sym_' + sk[sy])) { if (moving) { g.globalAlpha = 0.45; g.drawImage(im, cx - 36, yy - 38, 72, 62); g.drawImage(im, cx - 36, yy - 24, 72, 62); g.globalAlpha = 0.6; } g.drawImage(im, cx - 36, yy - 31, 72, 62); g.globalAlpha = 1; }
          }
          const sg = g.createLinearGradient(0, 84, 0, 232); sg.addColorStop(0, 'rgba(0,0,0,.55)'); sg.addColorStop(0.28, 'rgba(0,0,0,0)'); sg.addColorStop(0.72, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = sg; g.fillRect(cx - 58, 84, 116, 148);
          g.restore();
        });
        const gl = g.createLinearGradient(124, 80, 516, 236); gl.addColorStop(0, 'rgba(255,255,255,.18)'); gl.addColorStop(0.35, 'rgba(255,255,255,0)'); gl.addColorStop(0.5, 'rgba(255,255,255,.07)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.fillRect(124, 80, 392, 156);
        g.save(); g.shadowColor = '#ef4444'; g.shadowBlur = 8; g.strokeStyle = '#f87171'; g.lineWidth = 2; g.beginPath(); g.moveTo(130, 158); g.lineTo(510, 158); g.stroke(); g.restore();
        g.fillStyle = '#fbbf24'; g.beginPath(); g.moveTo(112, 148); g.lineTo(126, 158); g.lineTo(112, 168); g.fill(); g.beginPath(); g.moveTo(528, 148); g.lineTo(514, 158); g.lineTo(528, 168); g.fill();
        // lever
        const ly = spinning ? 150 : 100; g.strokeStyle = '#9ca3af'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(556, 160); g.lineTo(582, ly); g.stroke(); g.lineCap = 'butt';
        const bgl = g.createRadialGradient(578, ly - 4, 2, 582, ly, 12); bgl.addColorStop(0, '#fecaca'); bgl.addColorStop(1, '#b91c1c'); g.fillStyle = bgl; g.beginPath(); g.arc(582, ly, 11, 0, 7); g.fill();
        // LCD
        this.rr(g, 124, 246, 392, 56, 8); g.fillStyle = '#031a0f'; g.fill(); g.strokeStyle = '#14532d'; g.lineWidth = 2; g.stroke();
        this.gtxt(g, S.msg, 320, 270, 16, '#4ade80', 'center', '#16a34a');
        this.gtxt(g, `APUESTA ${S.bet}`, 140, 294, 12, '#86efac', 'left'); this.gtxt(g, `SALDO ${Game.player.pelas}`, 320, 294, 12, '#86efac'); this.gtxt(g, `BALANCE ${S.net >= 0 ? '+' : ''}${S.net}`, 500, 294, 12, S.net >= 0 ? '#86efac' : '#fca5a5', 'right');
        this.vig(g, 0.5);
        this.hint('Toca/ESPACIO: gira. Luego toca 3 veces para parar cada rodillo. 3 iguales = premio, cerezas = devolución. Sal cuando quieras.');
      },

      /* ---------- CAJA FUERTE ---------- */
      drw_safe(g, S) {
        const cx = 320, cy = 196, R = 138, t = this.now();
        g.fillStyle = '#0a0d12'; g.fillRect(0, 0, 640, 380);
        const bgk = S.b && S.b.bg && V6I.ok(S.b.bg) ? V6I[S.b.bg] : (MGI.ok('mg_safe') ? MGI.mg_safe : null); if (bgk) { const im = bgk, sc = 380 / im.naturalHeight; g.globalAlpha = S.b && S.b.bg ? 0.75 : 1; g.drawImage(im, 320 - im.naturalWidth * sc / 2, 0, im.naturalWidth * sc, 380); g.globalAlpha = 1; }
        g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 0, 640, 380);
        g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.arc(cx + 5, cy + 9, R + 22, 0, 7); g.fill();
        const rim = g.createRadialGradient(cx - 50, cy - 60, 20, cx, cy, R + 24); rim.addColorStop(0, '#d1d5db'); rim.addColorStop(0.5, '#6b7280'); rim.addColorStop(1, '#1f2937');
        g.fillStyle = rim; g.beginPath(); g.arc(cx, cy, R + 22, 0, 7); g.fill();
        for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 + 0.2, bx = cx + Math.cos(a) * (R + 11), by = cy + Math.sin(a) * (R + 11); const bg = g.createRadialGradient(bx - 1, by - 1, 1, bx, by, 5); bg.addColorStop(0, '#f3f4f6'); bg.addColorStop(1, '#4b5563'); g.fillStyle = bg; g.beginPath(); g.arc(bx, by, 4.5, 0, 7); g.fill(); }
        const pl = g.createRadialGradient(cx - 40, cy - 50, 10, cx, cy, R); pl.addColorStop(0, '#3a4452'); pl.addColorStop(1, '#0f141b'); g.fillStyle = pl; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
        g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 2; g.stroke();
        for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, big = i % 5 === 0, r1 = R - (big ? 18 : 9); g.strokeStyle = big ? '#e5e7eb' : '#7b8494'; g.lineWidth = big ? 2.5 : 1; g.beginPath(); g.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.lineTo(cx + Math.cos(a) * (R - 3), cy + Math.sin(a) * (R - 3)); g.stroke(); }
        g.font = `bold 10px ${this.FONT}`; g.textAlign = 'center'; g.fillStyle = '#cbd5e1'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.fillText(String(i * 8), cx + Math.cos(a) * (R - 31), cy + Math.sin(a) * (R - 31) + 3); }
        if (S.tgt.length && S.locked < 3) { const tg = S.tgt[S.locked] * Math.PI / 180, w = S.W * Math.PI / 360; g.save(); g.shadowColor = '#4ade80'; g.shadowBlur = 14; g.strokeStyle = 'rgba(74,222,128,.95)'; g.lineWidth = 12; g.beginPath(); g.arc(cx, cy, R - 44, tg - w, tg + w); g.stroke(); g.restore(); }
        const a = S.a * Math.PI / 180, nc = S.flash > 0 ? '#22c55e' : (S.flash < 0 ? '#ef4444' : '#fbbf24');
        g.save(); g.shadowColor = nc; g.shadowBlur = 12; g.strokeStyle = nc; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - Math.cos(a) * 18, cy - Math.sin(a) * 18); g.lineTo(cx + Math.cos(a) * (R - 8), cy + Math.sin(a) * (R - 8)); g.stroke(); g.restore();
        const kn = g.createRadialGradient(cx - 5, cy - 6, 2, cx, cy, 20); kn.addColorStop(0, '#f3f4f6'); kn.addColorStop(1, '#4b5563'); g.fillStyle = kn; g.beginPath(); g.arc(cx, cy, 17, 0, 7); g.fill();
        for (let i = 0; i < 3; i++) { const on = i < S.locked, lx = cx - 36 + i * 36; g.save(); g.fillStyle = on ? '#22c55e' : (S.flash < 0 ? '#ef4444' : '#3f1d1d'); if (on || S.flash < 0) { g.shadowColor = on ? '#22c55e' : '#ef4444'; g.shadowBlur = 12; } g.beginPath(); g.arc(lx, cy - R - 38, 7, 0, 7); g.fill(); g.restore(); }
        this.panel(g, 24, 330, 210, 40, 8); this.gtxt(g, 'ALARMA', 36, 346, 10, '#fca5a5', 'left'); this.bar(g, 36, 351, 186, 11, S.alarm, '#f59e0b', '#ef4444');
        if (S.alarm > 0.5) { g.fillStyle = `rgba(239,68,68,${0.18 * (0.5 + 0.5 * Math.sin(t * 14)) * S.alarm})`; g.fillRect(0, 0, 640, 380); }
        this.panel(g, 520, 330, 100, 40, 8); this.gtxt(g, `${Math.max(0, Math.ceil(S.time))}s`, 570, 358, 20, '#fde68a', 'center', '#f59e0b');
        this.gtxt(g, `TAMBOR ${Math.min(3, S.locked + 1)}/3${Game.hasItem('taladro') ? ' · TALADRO' : ''}`, 320, 24, 15, '#fde68a');
        if (S.msg) this.gtxt(g, S.msg, 320, 372, 20, '#fff', 'center', '#22c55e');
        this.vig(g, 0.45);
        this.hint('Toca/ESPACIO justo cuando la aguja pase por la zona verde. Cada fallo sube la alarma.');
      },

      /* ---------- CAJA DE LA FARMACIA ---------- */
      drw_till(g, S) {
        const t = this.now();
        const bg = g.createLinearGradient(0, 0, 0, 380); bg.addColorStop(0, '#17312a'); bg.addColorStop(1, '#08130f'); g.fillStyle = bg; g.fillRect(0, 0, 640, 380);
        g.fillStyle = 'rgba(255,255,255,.04)'; for (let x = 0; x < 640; x += 40) g.fillRect(x, 0, 1, 380);
        g.fillStyle = '#e5e7eb'; g.fillRect(0, 0, 640, 6); g.fillStyle = '#16a34a'; g.fillRect(0, 6, 640, 3);
        if (MGI.ok('mg_till')) g.drawImage(MGI.mg_till, 6, 100, 190, 190 * MGI.mg_till.naturalHeight / MGI.mg_till.naturalWidth);
        if (SPR.ok('mancebo_farmacia')) g.drawImage(SPR.mancebo_farmacia, 478, 118, 120, 126);
        const top = 56, hh = 270;
        this.panel(g, 232, 44, 176, 292, 12);
        // tubo
        const tb = g.createLinearGradient(284, 0, 356, 0); tb.addColorStop(0, '#04090a'); tb.addColorStop(0.5, '#0c1c1a'); tb.addColorStop(1, '#04090a'); this.rr(g, 284, top, 72, hh, 8); g.fillStyle = tb; g.fill();
        for (let i = 0; i <= 10; i++) { g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(i % 5 === 0 ? 346 : 350, top + (hh / 10) * i, i % 5 === 0 ? 10 : 6, 1); }
        g.save(); g.shadowColor = '#22c55e'; g.shadowBlur = 16; g.fillStyle = 'rgba(34,197,94,.5)'; g.fillRect(288, top + (1 - S.z - S.zh / 2) * hh, 64, S.zh * hh); g.restore();
        g.strokeStyle = '#4ade80'; g.lineWidth = 1.5; g.strokeRect(288, top + (1 - S.z - S.zh / 2) * hh, 64, S.zh * hh);
        const my = top + (1 - S.m) * hh, mc = S.inz ? '#4ade80' : '#fbbf24';
        g.save(); g.shadowColor = mc; g.shadowBlur = 14; g.fillStyle = mc; g.beginPath(); g.moveTo(278, my); g.lineTo(292, my - 8); g.lineTo(292, my + 8); g.closePath(); g.fill(); g.fillRect(292, my - 2.5, 60, 5); g.beginPath(); g.moveTo(362, my); g.lineTo(348, my - 8); g.lineTo(348, my + 8); g.closePath(); g.fill(); g.restore();
        const sg = g.createLinearGradient(284, 0, 356, 0); sg.addColorStop(0, 'rgba(255,255,255,.12)'); sg.addColorStop(0.3, 'rgba(255,255,255,0)'); g.fillStyle = sg; g.fillRect(284, top, 72, hh);
        // alarma (sirena)
        const pulse = 0.5 + 0.5 * Math.sin(t * (4 + S.alarm * 20)); g.save(); g.shadowColor = '#ef4444'; g.shadowBlur = 6 + 22 * S.alarm * pulse; g.fillStyle = `rgba(239,68,68,${0.35 + 0.65 * S.alarm * pulse})`; g.beginPath(); g.arc(250, 60, 11, Math.PI, 0); g.fill(); g.restore();
        g.fillStyle = '#374151'; g.fillRect(238, 60, 24, 6);
        this.rr(g, 242, 80, 16, 220, 8); g.fillStyle = '#06080a'; g.fill(); g.save(); this.rr(g, 243, 81, 14, 218, 7); g.clip(); const ag = g.createLinearGradient(0, 300, 0, 80); ag.addColorStop(0, '#f59e0b'); ag.addColorStop(1, '#ef4444'); g.fillStyle = ag; g.fillRect(243, 299 - 218 * Math.min(1, S.alarm), 14, 218 * Math.min(1, S.alarm)); g.restore();
        this.gtxt(g, 'ALARMA', 250, 320, 9, '#fca5a5');
        // botín (monedas)
        this.rr(g, 382, 80, 16, 220, 8); g.fillStyle = '#06080a'; g.fill(); g.save(); this.rr(g, 383, 81, 14, 218, 7); g.clip(); const bg2 = g.createLinearGradient(0, 300, 0, 80); bg2.addColorStop(0, '#16a34a'); bg2.addColorStop(1, '#86efac'); g.fillStyle = bg2; g.fillRect(383, 299 - 218 * Math.min(1, S.prog), 14, 218 * Math.min(1, S.prog)); g.restore();
        g.fillStyle = '#fbbf24'; for (let i = 0; i < Math.floor(Math.min(1, S.prog) * 8); i++) { g.beginPath(); g.ellipse(390, 292 - i * 26, 9, 4, 0, 0, 7); g.fill(); g.strokeStyle = '#92400e'; g.lineWidth = 1; g.stroke(); }
        this.gtxt(g, 'BOTÍN', 390, 320, 9, '#86efac');
        this.gtxt(g, `${Math.max(0, Math.ceil(S.time))}s`, 320, 36, 16, '#fde68a', 'center', '#f59e0b');
        if (S.msg) { this.panel(g, 160, 168, 320, 42, 10); this.gtxt(g, S.msg, 320, 196, 17, '#fff', 'center', '#22c55e'); }
        this.vig(g, 0.45);
        this.hint('Mantén pulsado (o ESPACIO) para subir la mira, suelta para bajar. Mantenla en la zona verde para intimidar sin que salte la alarma.');
      },

      /* ---------- HACER EL PUENTE ---------- */
      init_hotwire(o) {
        const m = o.mana || 3;
        return { ph: 0, mana: m, W: Math.min(0.34, 0.12 + m * 0.022), alarm: 0, time: 34 + m, T: 0, cur: 0, cp: 0, cd: 1, zc: 0.3 + Math.random() * 0.5, strip: [0, 0, 0], seq: [], showI: 0, showT: 0, mode: 'show', inI: 0, hitK: -1, hitT: 0, rpm: 0, hold: 0, over: 0, msg: '', sp: [], flash: 0, shake: 0, car: o.car || '', win: false, wires: [{ c: '#dc2626', n: 'ROJO' }, { c: '#eab308', n: 'AMARILLO' }, { c: '#2563eb', n: 'AZUL' }] };
      },
      hwSeq(S) { S.seq = [0, 1, 2].map(() => Math.floor(Math.random() * 3)); S.mode = 'show'; S.showI = 0; S.showT = 0.9; S.inI = 0; },
      upd_hotwire(dt, S) {
        S.T += dt; S.flash -= dt; S.shake -= dt; S.hitT -= dt; this.stepSpark(S, dt);
        if (S.over) { S.over -= dt; if (S.over <= 0) this.end({ win: S.win, alarm: S.alarm >= 1 }); return; }
        S.time -= dt;
        const press = this.ptr.jd || this.actJ, bad = (m) => { S.alarm += m; S.shake = 0.3; S.flash = -0.3; AudioEngine.playOneShot(140, 'sawtooth', 0.14, 0.09); };
        if (S.ph === 0) {
          S.cp += S.cd * (0.85 + S.cur * 0.3) * dt; if (S.cp > 1) { S.cp = 1; S.cd = -1; } if (S.cp < 0) { S.cp = 0; S.cd = 1; }
          if (press) {
            if (Math.abs(S.cp - S.zc) <= S.W / 2) {
              S.strip[S.cur] = 1; this.spark(S, 80 + S.zc * 480, 130 + S.cur * 55, 10, '#fbbf24'); S.cur++; S.flash = 0.15; AudioEngine.playOneShot(620 + S.cur * 120, 'triangle', 0.09, 0.07);
              S.zc = 0.15 + Math.random() * 0.7; S.cp = 0; S.cd = 1; if (S.cur >= 3) { S.ph = 1; this.hwSeq(S); }
            } else bad(0.18);
          }
        } else if (S.ph === 1) {
          S.showT -= dt;
          if (S.mode === 'show') {
            if (S.showT <= 0) { S.showI++; S.showT = 0.65; if (S.showI > S.seq.length) { S.mode = 'input'; S.inI = 0; } else AudioEngine.playOneShot(380 + S.seq[S.showI - 1] * 180, 'square', 0.08, 0.22); }
          } else {
            let k = -1; const kj = this.keyJ;
            if (kj === 'Digit1' || kj === 'Numpad1' || kj === 'ArrowLeft') k = 0; else if (kj === 'Digit2' || kj === 'Numpad2' || kj === 'ArrowDown') k = 1; else if (kj === 'Digit3' || kj === 'Numpad3' || kj === 'ArrowRight') k = 2;
            if (this.ptr.jd) { const px = this.ptr.x, py = this.ptr.y; if (py > 110 && py < 310) [130, 320, 510].forEach((wx, i) => { if (Math.abs(px - wx) < 78) k = i; }); }
            if (k >= 0) {
              S.hitK = k; S.hitT = 0.25;
              if (k === S.seq[S.inI]) { S.inI++; this.spark(S, [130, 320, 510][k], 210, 8, S.wires[k].c); AudioEngine.playOneShot(380 + k * 180, 'square', 0.08, 0.15); if (S.inI >= S.seq.length) { S.ph = 2; S.rpm = 0; S.hold = 0; } }
              else { bad(0.2); S.mode = 'show'; S.showI = 0; S.showT = 0.9; S.inI = 0; }
            }
          }
        } else if (S.ph === 2) {
          if (press) { S.rpm += 0.13; AudioEngine.playOneShot(110 + S.rpm * 160, 'sawtooth', 0.05, 0.06); }
          S.rpm = Math.max(0, S.rpm - 0.33 * dt);
          if (S.rpm > 0.93) { S.rpm = 0.15; S.hold = 0; S.msg = '¡AHOGADO! Más suave'; bad(0.16); }
          if (S.rpm >= 0.55 && S.rpm <= 0.82) S.hold += dt; else S.hold = Math.max(0, S.hold - dt * 1.5);
          if (S.hold >= 1.1) { S.win = true; S.over = 1.1; S.msg = '¡MOTOR EN MARCHA!'; this.spark(S, 320, 250, 30, '#fde047'); AudioEngine.playOneShot(90, 'sawtooth', 0.2, 0.5, 260); }
        }
        if (!S.over && (S.alarm >= 1 || S.time <= 0)) { S.win = false; S.over = 1.2; S.msg = S.alarm >= 1 ? '¡SALTA LA ALARMA!' : 'Se acaba el tiempo'; }
      },
      drw_hotwire(g, S) {
        const t = this.now(), sx = S.shake > 0 ? (Math.random() - 0.5) * 6 : 0;
        g.save(); g.translate(sx, 0);
        const bg = g.createLinearGradient(0, 0, 0, 380); bg.addColorStop(0, '#1a1d22'); bg.addColorStop(1, '#07080a'); g.fillStyle = bg; g.fillRect(-10, 0, 660, 380);
        const foto = MGI.ok('mg_puente_bg'); if (foto) g.drawImage(MGI.mg_puente_bg, 0, 0, 640, 380);
        // salpicadero / columna
        g.fillStyle = foto ? 'rgba(24,20,18,.3)' : '#23272e'; this.rr(g, 30, 70, 580, 240, 26); g.fill(); g.strokeStyle = '#3b414b'; g.lineWidth = 3; g.stroke();
        g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 30; i++) g.fillRect(48 + i * 19, 84, 2, 212);
        g.fillStyle = foto ? 'rgba(8,8,10,.5)' : '#0d0f12'; this.rr(g, 58, 96, 524, 190, 14); g.fill(); g.strokeStyle = '#000'; g.lineWidth = 2; g.stroke();
        // cápsula de luz (linterna)
        const lg = g.createRadialGradient(320, 190, 20, 320, 190, 300); lg.addColorStop(0, 'rgba(250,240,200,.16)'); lg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = lg; g.fillRect(0, 0, 640, 380);
        const wx = [130, 320, 510];
        if (S.ph === 0) {
          for (let i = 0; i < 3; i++) {
            const y = 130 + i * 55, w = S.wires[i], done = S.strip[i], act = i === S.cur;
            g.lineCap = 'round'; g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 13; g.beginPath(); g.moveTo(72, y + 4); g.lineTo(568, y + 4); g.stroke();
            g.strokeStyle = w.c; g.lineWidth = 11; g.beginPath(); g.moveTo(72, y); if (done) { g.lineTo(80 + S.zc * 0 + 240, y); g.moveTo(400, y); } g.lineTo(568, y); g.stroke();
            g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 3; g.beginPath(); g.moveTo(72, y - 3); g.lineTo(568, y - 3); g.stroke();
            if (done) { g.strokeStyle = '#d97706'; g.lineWidth = 5; g.beginPath(); g.moveTo(300, y); g.lineTo(340, y); g.stroke(); g.strokeStyle = '#fbbf24'; g.lineWidth = 2; g.beginPath(); g.moveTo(300, y - 1); g.lineTo(340, y - 1); g.stroke(); }
            if (act && !S.over) {
              const zx = 90 + S.zc * 460, zw = S.W * 460;
              g.save(); g.shadowColor = '#4ade80'; g.shadowBlur = 14; g.strokeStyle = '#4ade80'; g.lineWidth = 2; this.rr(g, zx - zw / 2, y - 16, zw, 32, 6); g.stroke(); g.fillStyle = 'rgba(74,222,128,.15)'; g.fill(); g.restore();
              const px = 90 + S.cp * 460; g.save(); g.shadowColor = '#fde047'; g.shadowBlur = 12; g.strokeStyle = '#fde047'; g.lineWidth = 3; g.beginPath(); g.moveTo(px - 11, y - 24); g.lineTo(px, y - 5); g.lineTo(px + 11, y - 24); g.moveTo(px - 11, y + 24); g.lineTo(px, y + 5); g.lineTo(px + 11, y + 24); g.stroke(); g.restore();
            }
          }
          this.gtxt(g, 'PELA LOS CABLES', 320, 322, 17, '#fde68a'); this.gtxt(g, `${S.cur}/3`, 320, 342, 13, '#a8a29e');
          this.hint('Toca/clic o ESPACIO cuando las tenazas estén sobre la zona verde para pelar el cable.');
        } else if (S.ph === 1) {
          for (let i = 0; i < 3; i++) {
            const w = S.wires[i], lit = (S.mode === 'show' && S.showI > 0 && S.showI <= S.seq.length && S.seq[S.showI - 1] === i && S.showT > 0.1) || (S.hitT > 0 && S.hitK === i);
            g.save(); if (lit) { g.shadowColor = w.c; g.shadowBlur = 28; }
            const gr = g.createLinearGradient(wx[i] - 60, 0, wx[i] + 60, 0); gr.addColorStop(0, '#111'); gr.addColorStop(0.5, w.c); gr.addColorStop(1, '#111');
            g.globalAlpha = lit ? 1 : 0.55; this.rr(g, wx[i] - 58, 116, 116, 168, 14); g.fillStyle = gr; g.fill(); g.globalAlpha = 1; g.strokeStyle = lit ? '#fff' : 'rgba(255,255,255,.3)'; g.lineWidth = lit ? 3 : 1.5; g.stroke(); g.restore();
            g.strokeStyle = '#d97706'; g.lineWidth = 5; g.beginPath(); g.moveTo(wx[i] - 16, 284); g.lineTo(wx[i] + 16, 284); g.stroke();
            this.gtxt(g, String(i + 1), wx[i], 215, 46, '#fff', 'center', lit ? w.c : null);
          }
          const prog = S.mode === 'show' ? 'MEMORIZA LA SECUENCIA...' : `REPÍTELA  ${S.inI}/${S.seq.length}`;
          this.gtxt(g, prog, 320, 322, 17, S.mode === 'show' ? '#fde68a' : '#86efac'); this.gtxt(g, 'Toca el cable · o teclas 1 / 2 / 3', 320, 342, 12, '#a8a29e');
          this.hint('Empalma los cables en el orden que se ilumina. Un fallo sube la alarma y repite la secuencia.');
        } else {
          const cx = 320, cy = 262, R = 112;
          const gl = g.createRadialGradient(cx, cy - 20, 10, cx, cy, R + 8); gl.addColorStop(0, '#202833'); gl.addColorStop(1, '#06090d'); g.fillStyle = gl; g.beginPath(); g.arc(cx, cy, R + 8, Math.PI, 0); g.closePath(); g.fill(); g.strokeStyle = '#6b7280'; g.lineWidth = 4; g.stroke();
          const arc = (a0, a1, col, w) => { g.save(); g.strokeStyle = col; g.lineWidth = w; g.shadowColor = col; g.shadowBlur = 10; g.beginPath(); g.arc(cx, cy, R - 14, Math.PI + a0 * Math.PI, Math.PI + a1 * Math.PI); g.stroke(); g.restore(); };
          arc(0.55, 0.82, '#22c55e', 10); arc(0.93, 1, '#ef4444', 10);
          for (let i = 0; i <= 20; i++) { const a = Math.PI + (i / 20) * Math.PI, big = i % 5 === 0; g.strokeStyle = '#e5e7eb'; g.lineWidth = big ? 2.5 : 1; g.beginPath(); g.moveTo(cx + Math.cos(a) * (R - (big ? 34 : 28)), cy + Math.sin(a) * (R - (big ? 34 : 28))); g.lineTo(cx + Math.cos(a) * (R - 22), cy + Math.sin(a) * (R - 22)); g.stroke(); }
          const na = Math.PI + Math.min(1, S.rpm) * Math.PI + (S.rpm > 0.05 ? Math.sin(t * 40) * 0.015 * S.rpm : 0), inz = S.rpm >= 0.55 && S.rpm <= 0.82;
          g.save(); g.shadowColor = inz ? '#22c55e' : '#fbbf24'; g.shadowBlur = 12; g.strokeStyle = inz ? '#4ade80' : '#fbbf24'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(na) * (R - 20), cy + Math.sin(na) * (R - 20)); g.stroke(); g.restore();
          g.fillStyle = '#d1d5db'; g.beginPath(); g.arc(cx, cy, 9, 0, 7); g.fill();
          this.bar(g, 220, 282, 200, 10, S.hold / 1.1, '#16a34a', '#86efac'); this.gtxt(g, 'MANTÉN EL RÉGIMEN EN LO VERDE', 320, 312, 13, '#86efac');
          this.gtxt(g, 'ARRANCA', 320, 90, 18, '#fde68a', 'center', '#f59e0b'); this.gtxt(g, 'Toca / ESPACIO rápido, sin pasarte', 320, 112, 12, '#a8a29e');
          this.hint('Pisa el acelerador a toques: mantén el régimen en la zona verde ~1 s. Si te pasas se ahoga y salta la alarma.');
        }
        this.drawSpark(g, S);
        g.restore();
        // HUD
        this.panel(g, 14, 6, 612, 34, 8);
        for (let i = 0; i < 3; i++) { const on = i < S.ph || (S.win && i === 2); g.fillStyle = on ? '#22c55e' : (i === S.ph ? '#fbbf24' : '#3f3f46'); g.beginPath(); g.arc(34 + i * 26, 23, 7, 0, 7); g.fill(); }
        this.gtxt(g, ['PELAR', 'EMPALMAR', 'ARRANCAR'][Math.min(2, S.ph)], 118, 28, 13, '#fde68a', 'left');
        this.gtxt(g, 'ALARMA', 300, 28, 10, '#fca5a5', 'left'); this.bar(g, 346, 17, 150, 11, S.alarm, '#f59e0b', '#ef4444');
        this.gtxt(g, `${Math.max(0, Math.ceil(S.time))}s`, 600, 28, 16, '#fde68a', 'right');
        if (S.flash < 0 && S.flash > -0.3) { g.fillStyle = `rgba(239,68,68,${0.25 * (1 + S.flash / 0.3)})`; g.fillRect(0, 0, 640, 380); }
        if (S.msg) { this.panel(g, 150, 160, 340, 44, 10); this.gtxt(g, S.msg, 320, 189, 20, S.win ? '#86efac' : '#fff', 'center', S.win ? '#16a34a' : null); }
        this.vig(g, 0.55);
      }
    });

    /* ===== MAPA COMPLETO v2: plano de ciudad ===== */
    const FullMap = {
      el: null, c: null, g: null, base: null, S: 0.34, view: { x: 0, y: 0, z: 1 }, drag: null, pts: {}, pinch: 0, shown: false, W: 0, H: 0, flip: 0,
      EMO: { bank: '🏦', pharmacy: '💊', corrupt_bar: '🍺', safehouse: '🏠', billar: '🎱', market: '🛒', decor: '' },
      build() {
        if (this.el) return;
        const d = document.createElement('div'); d.id = 'fmOverlay';
        d.style.cssText = 'display:none;position:fixed;inset:0;z-index:250;background:#0b1520;touch-action:none;user-select:none';
        d.innerHTML = '<canvas id="fmC" style="width:100%;height:100%;display:block;cursor:grab"></canvas>' +
          '<div style="position:absolute;top:10px;right:10px;display:flex;gap:6px;font-family:\'Chakra Petch\',sans-serif">' +
          ['<button data-a="in">＋</button>', '<button data-a="out">－</button>', '<button data-a="me">◎ YO</button>', '<button data-a="goal">⚑ OBJETIVO</button>', '<button data-a="x">✖ CERRAR</button>'].join('') + '</div>';
        d.querySelectorAll('button').forEach(b => { b.style.cssText = 'background:#1c2733;color:#fde68a;border:1.5px solid #b45309;border-radius:8px;padding:8px 12px;font:700 13px "Chakra Petch",sans-serif;cursor:pointer'; b.onclick = (e) => { e.stopPropagation(); this.act(b.dataset.a); }; });
        document.body.appendChild(d); this.el = d; this.c = d.querySelector('#fmC'); this.g = this.c.getContext('2d');
        const c = this.c;
        c.addEventListener('wheel', e => { e.preventDefault(); this.zoomAt(e.offsetX, e.offsetY, e.deltaY < 0 ? 1.18 : 1 / 1.18); }, { passive: false });
        c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); this.pts[e.pointerId] = { x: e.offsetX, y: e.offsetY }; const k = Object.keys(this.pts); if (k.length === 2) { const a = this.pts[k[0]], b = this.pts[k[1]]; this.pinch = Math.hypot(a.x - b.x, a.y - b.y); } else this.drag = { x: e.offsetX, y: e.offsetY, vx: this.view.x, vy: this.view.y }; c.style.cursor = 'grabbing'; });
        c.addEventListener('pointermove', e => {
          if (!this.pts[e.pointerId]) return; this.pts[e.pointerId] = { x: e.offsetX, y: e.offsetY }; const k = Object.keys(this.pts);
          if (k.length === 2) { const a = this.pts[k[0]], b = this.pts[k[1]], d = Math.hypot(a.x - b.x, a.y - b.y); if (this.pinch) this.zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, d / this.pinch); this.pinch = d; }
          else if (this.drag) { this.view.x = this.drag.vx - (e.offsetX - this.drag.x) / (this.fit() * this.view.z); this.view.y = this.drag.vy - (e.offsetY - this.drag.y) / (this.fit() * this.view.z); }
        });
        const up = e => { delete this.pts[e.pointerId]; this.pinch = 0; if (!Object.keys(this.pts).length) { this.drag = null; c.style.cursor = 'grab'; } };
        c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
      },
      act(a) {
        if (a === 'x') Game.fullMapOpen = false; else if (a === 'in') this.zoomAt(this.W / 2, this.H / 2, 1.4); else if (a === 'out') this.zoomAt(this.W / 2, this.H / 2, 1 / 1.4);
        else if (a === 'me') this.center(this.me()); else if (a === 'goal') { const w = Game.getActiveWaypoint(); if (w) this.center(w); }
      },
      me() { const P = Game.player, v = P.inVehicle; return { x: v ? v.x : P.x, y: v ? v.y : P.y, a: v ? v.angle : (P.angle || 0) }; },
      center(p) { this.view.x = p.x; this.view.y = p.y; },
      fit() { return Math.min(this.W / (WORLD_X1 - WORLD_X0), this.H / WORLD_H); },
      zoomAt(sx, sy, f) {
        const k = this.fit(), v = this.view, z0 = v.z, z1 = Math.max(0.9, Math.min(6, z0 * f));
        const wx = v.x + (sx - this.W / 2) / (k * z0), wy = v.y + (sy - this.H / 2) / (k * z0); v.z = z1;
        v.x = wx - (sx - this.W / 2) / (k * z1); v.y = wy - (sy - this.H / 2) / (k * z1);
      },
      /* ---- capa base prerenderizada ---- */
      bake() {
        const S = this.S, WW = Math.round((WORLD_X1 - WORLD_X0) * S), HH = Math.round(WORLD_H * S);
        const cv = document.createElement('canvas'); cv.width = WW; cv.height = HH; const g = cv.getContext('2d');
        const X = x => (x - WORLD_X0) * S, Y = y => y * S, K = 96;
        let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
        // mar
        const sea = g.createLinearGradient(X(WORLD_SIZE + 800), 0, X(WORLD_X1), 0); sea.addColorStop(0, '#2f7fb8'); sea.addColorStop(1, '#14507f'); g.fillStyle = sea; g.fillRect(0, 0, WW, HH);
        // tierra base ciudad
        g.fillStyle = '#e6dcc3'; g.fillRect(X(0), 0, WORLD_SIZE * S, HH);
        // distritos (tinte suave)
        g.fillStyle = 'rgba(110,190,120,.16)'; g.fillRect(X(0), 0, WORLD_SIZE * S, 820 * S); g.fillStyle = 'rgba(240,180,60,.13)'; g.fillRect(X(0), Y(820), WORLD_SIZE * S, 780 * S); g.fillStyle = 'rgba(220,100,90,.13)'; g.fillRect(X(0), Y(1600), WORLD_SIZE * S, 940 * S); g.fillStyle = 'rgba(230,110,180,.15)'; g.fillRect(X(0), Y(2540), WORLD_SIZE * S, 500 * S); g.fillStyle = 'rgba(90,170,220,.16)'; g.fillRect(X(0), Y(3040), WORLD_SIZE * S, (WORLD_H - 3040) * S);
        // montaña: verde con relieve
        const mg = g.createLinearGradient(0, 0, X(0), 0); mg.addColorStop(0, '#2c5a35'); mg.addColorStop(1, '#6f9a57'); g.fillStyle = mg; g.fillRect(0, 0, X(0), HH);
        g.strokeStyle = 'rgba(20,50,25,.28)'; g.lineWidth = 1;
        for (let k = 0; k < 9; k++) { g.beginPath(); for (let y = 0; y <= WORLD_H; y += 40) { const x = -1500 + k * 160 + 70 * Math.sin(y / 230 + k) + 40 * Math.sin(y / 90 + k * 2); y ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)); } g.stroke(); }
        if (Game.trees) Game.trees.forEach(t => { if (t.x > 0) return; g.fillStyle = t.kind === 'rock' ? 'rgba(120,120,115,.8)' : 'rgba(18,64,30,.75)'; g.beginPath(); g.arc(X(t.x), Y(t.y), t.kind === 'rock' ? 1.3 : 1.8, 0, 7); g.fill(); });
        // playa y orilla
        const sx0 = WORLD_SIZE; g.fillStyle = '#ecd9a0'; g.beginPath(); g.moveTo(X(sx0), 0); for (let y = 0; y <= WORLD_H; y += 20) g.lineTo(X(shoreX(y)), Y(y)); g.lineTo(X(sx0), HH); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2.5; g.beginPath(); for (let y = 0; y <= WORLD_H; y += 20) y ? g.lineTo(X(shoreX(y)), Y(y)) : g.moveTo(X(shoreX(y)), Y(y)); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1.5; for (let k = 1; k <= 4; k++) { g.beginPath(); for (let y = 0; y <= WORLD_H; y += 30) { const x = shoreX(y) + k * 90 + 14 * Math.sin(y / 50 + k); y ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)); } g.stroke(); }
        g.fillStyle = 'rgba(190,150,90,.35)'; for (let i = 0; i < 320; i++) { const y = rnd() * WORLD_H; g.fillRect(X(WORLD_SIZE + 40 + rnd() * (shoreX(y) - WORLD_SIZE - 60)), Y(y), 1.4, 1.4); }
        // solares / parques
        (Game.vacantLots || []).forEach(l => { g.fillStyle = '#9ccc82'; g.fillRect(X(l.tx * K), Y(l.ty * K), l.tw * K * S, l.th * K * S); g.strokeStyle = '#5d9c4d'; g.lineWidth = 1; g.strokeRect(X(l.tx * K), Y(l.ty * K), l.tw * K * S, l.th * K * S); });
        // manzanas (edificación implícita)
        const cols = Game.roadTileCols, rows = Game.roadTileRows;
        g.fillStyle = 'rgba(190,170,140,.35)';
        for (let i = 0; i < cols.length - 1; i++) for (let j = 0; j < rows.length - 1; j++) { const x0 = (cols[i] + 1) * K, x1 = cols[i + 1] * K, y0 = (rows[j] + 1) * K, y1 = rows[j + 1] * K; g.fillRect(X(x0) + 1, Y(y0) + 1, (x1 - x0) * S - 2, (y1 - y0) * S - 2); }
        // calles
        const road = (x0, y0, x1, y1) => { g.fillStyle = '#6b6258'; g.fillRect(X(x0) - 1.5, Y(y0) - 1.5, (x1 - x0) * S + 3, (y1 - y0) * S + 3); g.fillStyle = '#f7f1e1'; g.fillRect(X(x0), Y(y0), (x1 - x0) * S, (y1 - y0) * S); };
        cols.forEach(c => road(c * K, 0, c * K + K, WORLD_H)); rows.forEach(r => road(0, r * K, WORLD_SIZE, r * K + K));
        g.fillStyle = '#f7f1e1'; cols.forEach(c => rows.forEach(r => g.fillRect(X(c * K), Y(r * K), K * S, K * S)));
        g.strokeStyle = '#d6a21f'; g.lineWidth = 1; g.setLineDash([5, 4]); cols.forEach(c => { g.beginPath(); g.moveTo(X(c * K + K / 2), 0); g.lineTo(X(c * K + K / 2), HH); g.stroke(); }); rows.forEach(r => { g.beginPath(); g.moveTo(X(0), Y(r * K + K / 2)); g.lineTo(X(WORLD_SIZE), Y(r * K + K / 2)); g.stroke(); }); g.setLineDash([]);
        // carretera del Tibidabo
        [Game.mtRoad, Game.mtSpur].forEach(rd => { if (!rd) return; [['#4a4338', 7], ['#f2e8c8', 4.5]].forEach(([c, w]) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); rd.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.stroke(); }); });
        // edificios
        Game.buildings.forEach(b => {
          const x = X(b.x), y = Y(b.y), w = Math.max(5, b.w * S), h = Math.max(5, b.h * S);
          g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 2, y + 3, w, h);
          const col = b.neonColor || '#999'; g.fillStyle = col; g.globalAlpha = 0.82; g.fillRect(x, y, w, h); g.globalAlpha = 1;
          const gr = g.createLinearGradient(x, y, x, y + h); gr.addColorStop(0, 'rgba(255,255,255,.28)'); gr.addColorStop(1, 'rgba(0,0,0,.25)'); g.fillStyle = gr; g.fillRect(x, y, w, h);
          g.strokeStyle = '#2b2118'; g.lineWidth = 1.5; g.strokeRect(x, y, w, h);
        });
        // rejilla A-F / 1-6 sobre la ciudad
        g.strokeStyle = 'rgba(40,30,20,.12)'; g.lineWidth = 1; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(X(WORLD_SIZE * i / 6), 0); g.lineTo(X(WORLD_SIZE * i / 6), HH); g.stroke(); g.beginPath(); g.moveTo(X(0), Y(WORLD_SIZE * i / 6)); g.lineTo(X(WORLD_SIZE), Y(WORLD_SIZE * i / 6)); g.stroke(); }
        // grano de papel
        g.globalAlpha = 0.05; for (let i = 0; i < 4000; i++) { g.fillStyle = rnd() > 0.5 ? '#000' : '#fff'; g.fillRect(rnd() * WW, rnd() * HH, 1.2, 1.2); } g.globalAlpha = 1;
        this.base = cv;
      },
      /* ---- cada frame ---- */
      frame(open) {
        if (!open) { if (this.shown) { this.el.style.display = 'none'; this.shown = false; window.focus(); } return; }
        this.build();
        if (!this.shown) { this.shown = true; this.el.style.display = 'block'; this.resize(true); if (!this.base) this.bake(); const m = this.me(); this.view.z = 1.5; this.center(m); }
        this.resize(false); this.draw();
      },
      resize(force) {
        const w = window.innerWidth, h = window.innerHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
        if (force || this.W !== w || this.H !== h) { this.W = w; this.H = h; this.c.width = w * dpr; this.c.height = h * dpr; this.dpr = dpr; }
      },
      draw() {
        const g = this.g, W = this.W, H = this.H, v = this.view; if (v.z <= 1.05) { v.x = (WORLD_X0 + WORLD_X1) / 2; v.y = WORLD_H / 2; } const k = this.fit() * v.z, t = performance.now() / 1000;
        g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); g.fillStyle = '#0b1520'; g.fillRect(0, 0, W, H);
        const sx = (x) => W / 2 + (x - v.x) * k, sy = (y) => H / 2 + (y - v.y) * k;
        g.imageSmoothingQuality = 'high'; g.drawImage(this.base, sx(WORLD_X0), sy(0), (WORLD_X1 - WORLD_X0) * k, WORLD_H * k); if (window.Zonas) Zonas.fog(g, sx, sy, 0.82, true);
        const placed = []; const bad = (r) => placed.some(p => !(r.x2 < p.x1 || r.x1 > p.x2 || r.y2 < p.y1 || r.y1 > p.y2));
        const label = (txt, x, y, size, col, halo, force) => {
          g.font = `bold ${size}px "Chakra Petch",sans-serif`; const w = g.measureText(txt).width, r = { x1: x - w / 2 - 2, x2: x + w / 2 + 2, y1: y - size, y2: y + 3 };
          if (!force && bad(r)) return false; placed.push(r); g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 3.5; g.strokeStyle = halo; g.strokeText(txt, x, y); g.fillStyle = col; g.fillText(txt, x, y); return true;
        };
        const wp = Game.getActiveWaypoint();
        // nombres de zona (grandes, tenues)
        g.save(); g.globalAlpha = 0.5; [['TIBIDABO', -750, 1300, '#e8f5e0'], ['EL BESÒS', 1300, 260, '#2b4a2c'], ['EL PARALELO', 1300, 1240, '#5a4410'], ['BELLVITGE', 1300, 2100, '#5a1c18'], ['LA BARCELONETA', 3200, 1000, '#6b5420'], ['MAR MEDITERRÁNEO', 4500, 1500, '#d6ecff']].forEach(([n, x, y, c]) => { g.font = `bold ${Math.max(12, 20 * k * 3)}px "Chakra Petch",sans-serif`; g.textAlign = 'center'; g.fillStyle = c; g.fillText(n.split('').join(' '), sx(x), sy(y)); }); g.restore();
        // surtidores
        (Game.stations || []).forEach(st => { g.font = `${Math.max(12, 16 * Math.min(1.4, k * 3))}px sans-serif`; g.textAlign = 'center'; g.fillText('⛽', sx(st.x), sy(st.y) + 5); });
        // etiquetas de edificios (prioridad: objetivo, importantes, resto)
        const prio = (b) => (wp && Math.hypot(b.x + b.w / 2 - wp.x, b.y + b.h / 2 - wp.y) < 200 ? 0 : (['bank', 'corrupt_bar', 'safehouse', 'pharmacy'].includes(b.type) ? 1 : 2));
        const list = [...Game.buildings].sort((a, b) => prio(a) - prio(b));
        list.forEach(b => {
          const cx = sx(b.x + b.w / 2), cy = sy(b.y + b.h / 2); if (cx < -80 || cx > W + 80 || cy < -40 || cy > H + 40) return;
          const em = this.EMO[b.type]; if (em) { g.font = `${Math.max(13, Math.min(26, b.w * k * 0.4))}px sans-serif`; g.textAlign = 'center'; g.fillText(em, cx, cy + 6 - (v.z > 1.4 ? 7 : 0)); }
          if (v.z >= 1.2 || prio(b) < 2) label(b.name, cx, cy + (v.z > 1.4 ? 14 : 22), 11, '#fff', 'rgba(20,12,6,.95)', prio(b) === 0);
        });
        // esquinas de territorio
        (Game.turfCorners || []).forEach(tc => { const x = sx(tc.x), y = sy(tc.y); g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + 8); g.lineTo(x, y - 12); g.stroke(); g.fillStyle = tc.conquered ? '#22c55e' : '#ef4444'; g.beginPath(); g.moveTo(x, y - 12); g.lineTo(x + 12, y - 8); g.lineTo(x, y - 4); g.closePath(); g.fill(); g.stroke(); });
        // coches propios
        Game.vehicles.forEach(c => { if (c.owned && c !== Game.player.inVehicle) { g.fillStyle = '#38bdf8'; g.strokeStyle = '#052e44'; g.lineWidth = 1.5; g.beginPath(); g.arc(sx(c.x), sy(c.y), 4.5, 0, 7); g.fill(); g.stroke(); } });
        // policía
        Game.vehicles.forEach(c => { if (c.isPoliceAI) { const on = Math.floor(t * 4) % 2; g.fillStyle = on ? '#ef4444' : '#3b82f6'; g.shadowColor = g.fillStyle; g.shadowBlur = 10; g.beginPath(); g.arc(sx(c.x), sy(c.y), 5, 0, 7); g.fill(); g.shadowBlur = 0; } });
        // objetivo
        if (wp) {
          const x = sx(wp.x), y = sy(wp.y), pr = (t * 1.2) % 1, col = wp.color || '#fde047';
          if (x > 20 && x < W - 20 && y > 60 && y < H - 20) {
            g.strokeStyle = col; g.lineWidth = 3; g.globalAlpha = 1 - pr; g.beginPath(); g.arc(x, y, 10 + pr * 30, 0, 7); g.stroke(); g.globalAlpha = 1;
            g.fillStyle = col; g.strokeStyle = '#000'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x - 10, y - 26); g.lineTo(x + 10, y - 26); g.closePath(); g.fill(); g.stroke();
          } else { const a = Math.atan2(y - H / 2, x - W / 2), ex = W / 2 + Math.cos(a) * (Math.min(W, H) / 2 - 40) * (W / H > 1 ? W / H * 0.9 : 1), ey = H / 2 + Math.sin(a) * (H / 2 - 50); const px = Math.max(30, Math.min(W - 30, ex)), py = Math.max(70, Math.min(H - 30, ey)); g.save(); g.translate(px, py); g.rotate(a); g.fillStyle = col; g.strokeStyle = '#000'; g.lineWidth = 2; g.beginPath(); g.moveTo(14, 0); g.lineTo(-10, -10); g.lineTo(-10, 10); g.closePath(); g.fill(); g.stroke(); g.restore(); }
        }
        // jugador
        const me = this.me(), mx = sx(me.x), my = sy(me.y), pulse = (t * 1.5) % 1;
        g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.globalAlpha = 1 - pulse; g.beginPath(); g.arc(mx, my, 8 + pulse * 22, 0, 7); g.stroke(); g.globalAlpha = 1;
        g.save(); g.translate(mx, my); g.rotate(me.a); g.shadowColor = '#000'; g.shadowBlur = 6; g.fillStyle = '#fff'; g.strokeStyle = '#d97706'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(13, 0); g.lineTo(-9, -9); g.lineTo(-4, 0); g.lineTo(-9, 9); g.closePath(); g.fill(); g.stroke(); g.restore();
        label('TÚ', mx, my - 18, 11, '#fde68a', 'rgba(0,0,0,.95)', true);
        // cabecera
        const hg = g.createLinearGradient(0, 0, 0, 56); hg.addColorStop(0, 'rgba(8,14,22,.95)'); hg.addColorStop(1, 'rgba(8,14,22,0)'); g.fillStyle = hg; g.fillRect(0, 0, W, 60);
        g.font = 'bold 20px "Chakra Petch",sans-serif'; g.textAlign = 'left'; g.fillStyle = '#fbbf24'; g.fillText('BARCELONA \'84 · PLANO DEL BARRIO', 16, 30); g.font = '12px "Chakra Petch",sans-serif'; g.fillStyle = '#a8b3c2'; g.fillText('Arrastra para mover · rueda / pellizco para zoom · [M] o Esc cierra', 16, 48);
        // leyenda
        const lw = 190, lh = 132, lx = 12, ly = H - lh - 12; g.fillStyle = 'rgba(10,16,24,.88)'; g.strokeStyle = '#b45309'; g.lineWidth = 1.5; g.beginPath(); if (g.roundRect) g.roundRect(lx, ly, lw, lh, 10); else g.rect(lx, ly, lw, lh); g.fill(); g.stroke();
        g.font = 'bold 11px "Chakra Petch",sans-serif'; g.textAlign = 'left'; g.fillStyle = '#fbbf24'; g.fillText('LEYENDA', lx + 12, ly + 18);
        [['▲', '#fff', 'Tú'], ['⚑', '#fde047', 'Objetivo'], ['●', '#38bdf8', 'Tus coches'], ['●', '#ef4444', 'Policía'], ['⚑', '#ef4444', 'Esquina rival'], ['⚑', '#22c55e', 'Esquina tuya'], ['⛽', '#fbbf24', 'Gasolinera']].forEach(([ic, c, tx], i) => { const yy = ly + 36 + i * 14; g.fillStyle = c; g.font = '12px sans-serif'; g.fillText(ic, lx + 12, yy); g.fillStyle = '#d6dde6'; g.font = '11px "Chakra Petch",sans-serif'; g.fillText(tx, lx + 34, yy); });
        // brújula + escala
        const cx = W - 52, cy = H - 60; g.fillStyle = 'rgba(10,16,24,.8)'; g.beginPath(); g.arc(cx, cy, 34, 0, 7); g.fill(); g.strokeStyle = '#b45309'; g.stroke(); g.fillStyle = '#ef4444'; g.beginPath(); g.moveTo(cx, cy - 26); g.lineTo(cx - 7, cy); g.lineTo(cx + 7, cy); g.fill(); g.fillStyle = '#e5e7eb'; g.beginPath(); g.moveTo(cx, cy + 26); g.lineTo(cx - 7, cy); g.lineTo(cx + 7, cy); g.fill(); g.font = 'bold 11px "Chakra Petch",sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fde68a'; g.fillText('N', cx, cy - 30);
        const m100 = 100 * 8 * k; g.fillStyle = '#fff'; g.fillRect(W - 52 - 34 - 20 - m100, H - 22, m100, 4); g.fillRect(W - 52 - 34 - 20 - m100, H - 28, 2, 10); g.fillRect(W - 52 - 34 - 20 - 2, H - 28, 2, 10); g.font = '11px "Chakra Petch",sans-serif'; g.textAlign = 'right'; g.fillText('100 m', W - 52 - 34 - 20, H - 32);
      }
    };

    /* ===== FARMACIA v2: el semáforo del mancebo (sigilo, sin reflejos) ===== */
    Object.assign(MG, {
      init_till(o) { const ch = Game.getChar().stats.chuleria || 0; return { prog: 0, alarm: 0, time: 40, st: 'down', stT: 2.2 + ch * 0.1, ch, hold: false, grace: 0, over: 0, b: o.b, msg: '', sp: [], bob: 0 }; },
      upd_till(dt, S) {
        this.stepSpark(S, dt); S.bob += dt;
        if (S.over) { S.over -= dt; if (S.over <= 0) this.end({ win: S.win, b: S.b }); return; }
        S.time -= dt; S.stT -= dt; S.grace -= dt;
        if (S.stT <= 0) {
          if (S.st === 'down') { S.st = 'tell'; S.stT = 0.75 + S.ch * 0.03; AudioEngine.playOneShot(520, 'triangle', 0.06, 0.1); }
          else if (S.st === 'tell') { S.st = 'look'; S.stT = 1.1 + Math.random() * 0.7; S.grace = 0.24; AudioEngine.playOneShot(220, 'square', 0.08, 0.12); }
          else { S.st = 'down'; S.stT = 1.9 + Math.random() * 1.6 + S.ch * 0.12; }
        }
        const hold = !!(this.ptr.down || this.act); S.hold = hold;
        if (hold && S.st !== 'look') { S.prog += 0.2 * dt; if (Math.random() < dt * 14) this.spark(S, 120 + Math.random() * 40, 220, 1, '#fbbf24'); }
        else if (hold && S.st === 'look' && S.grace <= 0) { S.alarm += 1.5 * dt; S.msg = '¡TE HA VISTO!'; }
        else if (S.st !== 'look') S.msg = '';
        if (!hold || S.st !== 'look') S.alarm = Math.max(0, S.alarm - 0.08 * dt);
        if (S.prog >= 1) { S.win = true; S.over = 1.1; S.msg = '¡Caja vaciada!'; AudioEngine.playCash(); this.spark(S, 130, 230, 30, '#fde047'); }
        else if (S.alarm >= 1 || S.time <= 0) { S.win = false; S.over = 1.1; S.msg = S.alarm >= 1 ? '¡Ha llamado a la pasma!' : 'Se te acaba el tiempo'; }
      },
      drw_till(g, S) {
        const t = this.now();
        const bg = g.createLinearGradient(0, 0, 0, 380); bg.addColorStop(0, '#17312a'); bg.addColorStop(1, '#08130f'); g.fillStyle = bg; g.fillRect(0, 0, 640, 380);
        g.fillStyle = 'rgba(255,255,255,.04)'; for (let x = 0; x < 640; x += 40) g.fillRect(x, 0, 1, 380);
        g.fillStyle = '#e5e7eb'; g.fillRect(0, 0, 640, 6); g.fillStyle = '#16a34a'; g.fillRect(0, 6, 640, 3);
        const look = S.st === 'look', tell = S.st === 'tell';
        const col = look ? '#ef4444' : (tell ? '#fbbf24' : '#22c55e');
        // brillo detrás del mancebo según estado
        const gl = g.createRadialGradient(520, 190, 10, 520, 190, 150); gl.addColorStop(0, look ? 'rgba(239,68,68,.55)' : (tell ? 'rgba(251,191,36,.4)' : 'rgba(34,197,94,.3)')); gl.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gl; g.fillRect(340, 40, 300, 300);
        if (MGI.ok('mg_till')) { g.drawImage(MGI.mg_till, 104, 0, 586, 960, 0, 9, 226, 371); g.strokeStyle = '#d97706'; g.lineWidth = 2; g.strokeRect(0, 9, 226, 371); }   // farmacia pintada, recorte central
        if (SPR.ok('mancebo_farmacia')) { const sw = look ? 0 : Math.sin(S.bob * 2) * 2; g.save(); if (look) { g.translate(520, 0); g.scale(1.06, 1.06); g.translate(-520, -8); } g.drawImage(SPR.mancebo_farmacia, 458 + sw, 110, 124, 130); g.restore(); }
        // ojos / estado
        this.panel(g, 235, 54, 170, 70, 12);
        g.save(); g.shadowColor = col; g.shadowBlur = 18; g.fillStyle = col; g.beginPath(); g.arc(320, 80, 13, 0, 7); g.fill(); g.restore();
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(298, 80, 7, 5, 0, 0, 7); g.ellipse(342, 80, 7, 5, 0, 0, 7); g.fill();
        g.fillStyle = '#111'; const px = look ? 0 : (tell ? 2 : 4); g.beginPath(); g.arc(298 + px - 2, look ? 80 : 82, 2.6, 0, 7); g.arc(342 + px - 2, look ? 80 : 82, 2.6, 0, 7); g.fill();
        this.gtxt(g, look ? '¡TE MIRA! SUELTA' : (tell ? '¡CUIDADO!' : 'DISTRAÍDO · COGE'), 320, 112, 13, col, 'center', col);
        // botín
        this.panel(g, 232, 138, 176, 70, 10); this.gtxt(g, 'BOTÍN', 244, 156, 10, '#86efac', 'left'); this.bar(g, 244, 162, 152, 14, S.prog, '#16a34a', '#86efac');
        g.fillStyle = '#fbbf24'; for (let i = 0; i < Math.floor(Math.min(1, S.prog) * 10); i++) { g.beginPath(); g.ellipse(250 + i * 15, 192, 6, 3, 0, 0, 7); g.fill(); g.strokeStyle = '#92400e'; g.lineWidth = 1; g.stroke(); }
        // alarma
        this.panel(g, 232, 214, 176, 52, 10); this.gtxt(g, 'ALARMA', 244, 232, 10, '#fca5a5', 'left'); this.bar(g, 244, 238, 152, 14, S.alarm, '#f59e0b', '#ef4444');
        const pulse = 0.5 + 0.5 * Math.sin(t * (4 + S.alarm * 20)); g.save(); g.shadowColor = '#ef4444'; g.shadowBlur = 6 + 22 * S.alarm * pulse; g.fillStyle = `rgba(239,68,68,${0.3 + 0.7 * S.alarm * pulse})`; g.beginPath(); g.arc(388, 227, 6, Math.PI, 0); g.fill(); g.restore();
        // mano
        const hy = S.hold ? 232 : 262; g.fillStyle = look && S.hold ? '#ef4444' : '#e7bf98'; g.strokeStyle = '#7a4a28'; g.lineWidth = 2; g.beginPath(); g.ellipse(140, hy, 17, 13, 0, 0, 7); g.fill(); g.stroke();
        g.fillStyle = 'rgba(0,0,0,.35)'; this.rr(g, 232, 282, 176, 34, 8); g.fill(); this.gtxt(g, `${Math.max(0, Math.ceil(S.time))}s`, 320, 306, 18, '#fde68a', 'center', '#f59e0b');
        this.drawSpark(g, S);
        if (look && S.alarm > 0.2) { g.fillStyle = `rgba(239,68,68,${0.15 * S.alarm * (0.6 + 0.4 * Math.sin(t * 16))})`; g.fillRect(0, 0, 640, 380); }
        if (S.msg) { this.panel(g, 170, 322, 300, 40, 10); this.gtxt(g, S.msg, 320, 348, 17, S.win ? '#86efac' : '#fff', 'center', S.win ? '#16a34a' : '#ef4444'); }
        this.vig(g, 0.45);
        this.hint('Mantén pulsado (o ESPACIO) para coger la pasta mientras el mancebo mira para otro lado. Cuando se ponga amarillo y se gire, SUELTA. Sin prisa: un fallo pequeño no es la alarma.');
      }
    });

