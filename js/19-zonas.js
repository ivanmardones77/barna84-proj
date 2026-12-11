/* ===== ZONAS: la ciudad se abre poco a poco =====
   Fase 1. Empiezas en La Mina / El Besòs (norte). El resto de la ciudad está cerrado con vallas de obras que el jugador
   NO puede cruzar (a pie ni en coche) hasta cumplir misiones, fama y pelas. Los coches de policía y el tráfico no se ven afectados.
   - Barreras duras: Game.collidesWorld no cambia; el movimiento del jugador pregunta a Zonas.block() (05-game.js).
   - Niebla en el radar y en el mapa grande (Zonas.fog), vallas dibujadas en el mundo (Zonas.draw).
   - Se guarda qué zonas están abiertas en saveExtra/loadExtra; en partidas antiguas se abren solas si ya cumples los requisitos. */
(function () {
  'use strict';
  const W = 2592, H = 3840, X0 = -1536, X1 = 4128;
  // req: step = Game.campaignStep mínimo · stars = estrellas de fama · pelas = dinero en mano
  const ZONAS = [
    { id: 1, n: 'LA MINA · EL BESÒS' },
    { id: 2, n: 'EL PARALELO · CENTRO', req: { step: 2, stars: 1, pelas: 300 }, txt: ['Termina las misiones 1 y 2', 'Fama ★', '300 PTA'],
      rects: [[0, 1160, W, 1640]], news: 'Abren las obras de la Ronda: el Paral·lel ya se puede pisar. Cuidado con quién se cruza uno en el teatro.' },
    { id: 3, n: 'BELLVITGE', req: { step: 4, stars: 2, pelas: 800 }, txt: ['Completa la campaña', 'Fama ★★', '800 PTA'],
      rects: [[0, 1640, W, 2600]], news: 'Quitan los controles de Bellvitge. Los chavales del barrio ya miran de reojo a los coches nuevos.' },
    { id: 4, n: 'EL RAVAL Y EL PUERTO', req: { step: 4, stars: 3, pelas: 1500 }, txt: ['Completa la campaña', 'Fama ★★★', '1500 PTA'],
      rects: [[0, 2600, W, H]], news: 'Reabre el puerto: contenedores, sirenas y negocios que nadie nombra. Bienvenidos al Raval.' },
    { id: 5, n: 'TIBIDABO Y LA BARCELONETA', req: { step: 4, stars: 4, pelas: 2500 }, txt: ['Completa la campaña', 'Fama ★★★★', '2500 PTA'],
      rects: [[X0, 0, 0, H], [W, 0, X1, H]], news: 'Se despeja la montaña y la playa. Dicen que el Tibidabo se ve mejor con la ciudad a tus pies.' }
  ];
  // vallas: axis 'y' = línea horizontal en y=pos; dir = lado de la zona cerrada (+1 mayor, -1 menor); a..b = tramo
  const LINEAS = [
    { z: 2, axis: 'y', pos: 1160, dir: 1, a: -44, b: W + 44 },
    { z: 3, axis: 'y', pos: 1640, dir: 1, a: -44, b: W + 44 },
    { z: 4, axis: 'y', pos: 2600, dir: 1, a: -44, b: W + 44 },
    { z: 5, axis: 'x', pos: -24, dir: -1, a: 0, b: H },
    { z: 5, axis: 'x', pos: W + 24, dir: 1, a: 0, b: H }
  ];
  const P = (o, k, fn) => { const f = o[k]; o[k] = function () { return fn.call(this, f, ...arguments); }; };

  const Zonas = {
    open: { 1: true }, quiet: 0, hintEl: null, pat: null, tWarn: 0, near: null, pend: [], tick: 0,
    isOpen(id) { return !!this.open[id]; },
    reset() { this.open = { 1: true }; this.pend = []; },
    estado(z) {
      const G = typeof Game !== 'undefined' ? Game : null, p = G && G.player, r = z.req || {}, st = [G ? G.campaignStep >= r.step : false, (typeof Fama !== 'undefined' ? Fama.stars() : 0) >= r.stars, p ? p.pelas >= r.pelas : false];
      return st;
    },
    cumple(z) { return this.estado(z).every(Boolean); },
    texto(z) { const s = this.estado(z); return z.txt.map((t, i) => (s[i] ? '✓ ' : '✗ ') + t).join('  ·  '); },
    // ¿el movimiento (ox,oy)→(nx,ny) entra en una zona cerrada? Salir o moverse dentro de una zona nunca se bloquea.
    block(ox, oy, nx, ny, r) {
      const m = (r || 12) + 14;
      for (let i = 0; i < LINEAS.length; i++) {
        const L = LINEAS[i]; if (this.open[L.z]) continue;
        const along = L.axis === 'y' ? ox : oy; if (along < L.a - r || along > L.b + r) continue;
        const s0 = ((L.axis === 'y' ? oy : ox) - L.pos) * L.dir, s1 = ((L.axis === 'y' ? ny : nx) - L.pos) * L.dir;
        if (s0 < m && s1 > s0 && s1 > -m) { this.warn(L.z); return true; }
      }
      return false;
    },
    warn(id) {
      const now = performance.now(); if (now - this.tWarn < 2600) return; this.tWarn = now;
      const z = ZONAS.find(q => q.id === id); if (!z) return;
      try { showToast('🚧 ' + z.n + ' · ZONA CERRADA  ' + this.texto(z)); } catch (e) {}
      try { AudioEngine.playOneShot(140, 'square', 0.18, 0.05); } catch (e) {}
    },
    abrir(z) {
      this.open[z.id] = true; if (this.quiet > 0) return;
      try { showToast('🔓 ZONA ABIERTA: ' + z.n); } catch (e) {}
      try { const A = AudioEngine; [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => A.playOneShot(f, 'triangle', 0.16, 0.05), i * 110)); } catch (e) {}
      this.pend.push(z.news);
    },
    // ---- vallas de obras en el mundo ----
    hazard() {
      if (this.pat) return this.pat;
      const c = document.createElement('canvas'); c.width = 32; c.height = 12; const g = c.getContext('2d');
      g.fillStyle = '#f5f5f4'; g.fillRect(0, 0, 32, 12); g.fillStyle = '#dc2626';
      for (let i = -1; i < 3; i++) { g.beginPath(); g.moveTo(i * 16, 12); g.lineTo(i * 16 + 8, 12); g.lineTo(i * 16 + 20, 0); g.lineTo(i * 16 + 12, 0); g.closePath(); g.fill(); }
      return (this.pat = Game.ctx.createPattern(c, 'repeat'));
    },
    draw(ctx, cam, cw, ch, tick) {
      let any = false; for (let i = 0; i < LINEAS.length; i++) if (!this.open[LINEAS[i].z]) { any = true; break; } if (!any) return;
      const hw = cw / 2 / cam.zoom + 60, hh = ch / 2 / cam.zoom + 60, x0 = cam.x - hw, x1 = cam.x + hw, y0 = cam.y - hh, y1 = cam.y + hh;
      const pat = this.hazard();
      for (let i = 0; i < LINEAS.length; i++) {
        const L = LINEAS[i]; if (this.open[L.z]) continue;
        const horiz = L.axis === 'y', lo = horiz ? x0 : y0, hi = horiz ? x1 : y1, perp = horiz ? [y0, y1] : [x0, x1];
        if (L.pos < perp[0] || L.pos > perp[1]) continue;
        const a = Math.max(L.a, lo), b = Math.min(L.b, hi); if (b <= a) continue;
        ctx.save(); ctx.translate(horiz ? 0 : L.pos, horiz ? L.pos : 0); if (!horiz) { ctx.rotate(Math.PI / 2); if (L.dir > 0) ctx.scale(1, -1); }
        // sombra y valla de rayas (en 'x' se gira 90°: el eje de trabajo siempre es el horizontal)
        const A = a, B = b; if (!horiz) { /* tras girar, la coordenada a lo largo va en x */ }
        ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(A, -4, B - A, 22);
        ctx.fillStyle = pat; ctx.fillRect(A, -12, B - A, 12); ctx.fillStyle = '#7f1d1d'; ctx.fillRect(A, -14, B - A, 2); ctx.fillRect(A, 0, B - A, 2);
        // postes cada 96 px, conos cada 192 y luz ámbar intermitente
        const k0 = Math.ceil(A / 96) * 96, on = Math.floor(tick / 18) % 2;
        for (let k = k0; k < B; k += 96) {
          ctx.fillStyle = '#44403c'; ctx.fillRect(k - 3, -22, 6, 26);
          if (((k / 96) | 0) % 2 === 0) { ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.moveTo(k + 30, 18); ctx.lineTo(k + 38, 18); ctx.lineTo(k + 34, 4); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(k + 31, 11, 6, 2); }
          if (((k / 96) | 0) % 4 === 1) { ctx.fillStyle = on ? '#fbbf24' : '#78350f'; ctx.beginPath(); ctx.arc(k, -26, 5, 0, 7); ctx.fill(); }
        }
        ctx.restore();
        // cartel cada 576 px (en coordenadas de mundo, sin girar el texto)
        const z = ZONAS.find(q => q.id === L.z);
        for (let k = Math.ceil((a - 120) / 576) * 576 + 288; horiz && k < b + 120; k += 576) {
          const cx = horiz ? k : L.pos - L.dir * 120, cy = horiz ? L.pos - 55 : k;
          ctx.fillStyle = '#1c1917'; ctx.fillRect(cx - 96, cy - 23, 192, 46); ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2; ctx.strokeRect(cx - 94, cy - 21, 188, 42);
          ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 13px "Chakra Petch",sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('🚧 OBRES · ZONA TANCADA', cx, cy - 5); ctx.fillStyle = '#e7e5e4'; ctx.font = '11px "Chakra Petch",sans-serif'; ctx.fillText(z ? z.n : '', cx, cy + 13);
          ctx.fillStyle = '#44403c'; ctx.fillRect(cx - 5, cy + 23, 10, 32);
        }
      }
    },
    // ---- niebla en el radar y en el mapa grande ----
    fog(g, X, Y, alpha, labels) {
      for (let i = 1; i < ZONAS.length; i++) {
        const z = ZONAS[i]; if (this.open[z.id]) continue;
        g.save(); g.fillStyle = 'rgba(8,12,18,' + alpha + ')';
        z.rects.forEach(r => g.fillRect(X(r[0]), Y(r[1]), X(r[2]) - X(r[0]), Y(r[3]) - Y(r[1])));
        if (labels) {
          g.textAlign = 'center'; g.lineJoin = 'round';
          z.rects.forEach(r => {
            const cx = X((r[0] + r[2]) / 2), cy = Y((r[1] + r[3]) / 2); g.font = 'bold 18px "Chakra Petch",sans-serif'; g.lineWidth = 4; g.strokeStyle = '#000';
            g.strokeText('🔒 ' + z.n, cx, cy); g.fillStyle = '#fbbf24'; g.fillText('🔒 ' + z.n, cx, cy);
            g.font = '13px "Chakra Petch",sans-serif'; g.strokeText(this.texto(z), cx, cy + 22); g.fillStyle = '#e7e5e4'; g.fillText(this.texto(z), cx, cy + 22);
          });
        } else if (z.rects[0]) {
          g.fillStyle = 'rgba(251,191,36,.55)'; g.font = 'bold 12px sans-serif'; g.textAlign = 'center';
          z.rects.forEach(r => g.fillText('🔒', X((r[0] + r[2]) / 2), Y((r[1] + r[3]) / 2)));
        }
        g.restore();
      }
    },
    // ---- aviso cuando te acercas a una valla cerrada ----
    ui() {
      if (this.hintEl) return this.hintEl;
      const e = document.createElement('div'); e.id = 'zonaHint'; e.className = 'mono'; document.body.appendChild(e);
      const s = document.createElement('style');
      s.textContent = '#zonaHint{position:fixed;left:50%;transform:translateX(-50%);top:calc(var(--hudB,96px) + 16px);max-width:min(88vw,560px);z-index:43;background:rgba(28,25,23,.92);color:#fde68a;border:1.5px solid #f59e0b;border-radius:8px;padding:6px 12px;font-size:12px;line-height:1.35;text-align:center;display:none;pointer-events:none}#zonaHint b{display:block;color:#fbbf24;letter-spacing:.5px}';
      document.head.appendChild(s); return (this.hintEl = e);
    },
    poll() {
      const G = typeof Game !== 'undefined' ? Game : null; if (!G || !G.player || !G.buildings || !G.buildings.length) return;
      this.tick++;
      for (let i = 1; i < ZONAS.length; i++) { const z = ZONAS[i]; if (!this.open[z.id] && this.cumple(z)) this.abrir(z); }
      if (this.quiet > 0) this.quiet--;
      const v = G.player.inVehicle, x = v ? v.x : G.player.x, y = v ? v.y : G.player.y; let best = null, bd = 320;
      for (let i = 0; i < LINEAS.length; i++) {
        const L = LINEAS[i]; if (this.open[L.z]) continue;
        const along = L.axis === 'y' ? x : y; if (along < L.a || along > L.b) continue;
        const s = ((L.axis === 'y' ? y : x) - L.pos) * L.dir; if (s < 0 && -s < bd) { bd = -s; best = L; }
      }
      const e = this.ui();
      if (best && !(window.Escena && Escena.active) && !G.fullMapOpen && !(G.busy > 0.45) && !(typeof Interior !== "undefined" && Interior.on)) { const z = ZONAS.find(q => q.id === best.z); e.innerHTML = '<b>🚧 ' + z.n + ' · CERRADO</b>' + this.texto(z); e.style.display = 'block'; }
      else if (e.style.display !== 'none') e.style.display = 'none';
    },
    save() { return { o: Object.keys(this.open).filter(k => this.open[k]).map(Number) }; },
    load(d) { this.reset(); if (d && d.o) d.o.forEach(id => { this.open[id] = true; }); this.pend = []; }
  };
  window.Zonas = Zonas;

  const boot = () => {
    if (typeof Game === 'undefined' || !Game.init) return setTimeout(boot, 300);
    P(Game, 'init', function (o) { Zonas.reset(); return o.apply(this, [].slice.call(arguments, 1)); });
    P(Game, 'saveExtra', function (o) { const r = o.call(this) || {}; r.zonas = Zonas.save(); return r; });
    P(Game, 'loadExtra', function (o, e) { o.call(this, e); if (e && e.zonas) Zonas.load(e.zonas); else Zonas.reset(); Zonas.quiet = 3; });
    if (window.Locutor) P(Locutor, 'mundo', function (o, st) { return Zonas.pend.length ? Zonas.pend.shift() : o.call(this, st); });
    setInterval(() => { try { Zonas.poll(); } catch (e) {} }, 300);
  };
  boot();
})();
