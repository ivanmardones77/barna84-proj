/* ===== CARGA TOTAL (ordenador) =====
   Todo lo que antes daba tirones al jugar se hace en la pantalla de carga: imágenes del mundo, calles y mar horneados, y un
   ensayo oculto (cada zona de día y de noche, con sirena, humo y explosión). Los minijuegos cargan lo suyo al entrar, con fundido.
   En táctil no actúa: 300 MB de imágenes pueden cerrar el juego en móviles modestos.
   window.CARGA = { min, todo } lo ajustan las pruebas automáticas. Documento: docs/RENDIMIENTO.md */
(function () {
  'use strict';
  const O = Object.assign({ min: 10000, todo: true }, window.CARGA), pausa = ms => new Promise(r => setTimeout(r, ms)), frame = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
  const CargaTotal = {
    on: O.todo && !matchMedia('(pointer:coarse)').matches, vivas: [], hecho: false,      // vivas: referencias para que el navegador no las suelte

    async imagenes(prog) {
      if (!this.on || this.vivas.length) return; let n = 0, i = 0; const T = MANIFIESTO.length, fin = performance.now() + 25000;
      const uno = async () => { while (i < T && performance.now() < fin) { const im = new Image(); im.src = 'assets/' + MANIFIESTO[i++]; try { await im.decode(); this.vivas.push(im); } catch (e) { } prog(++n / T); } };
      await Promise.race([Promise.all(Array.from({ length: 12 }, uno)), pausa(25000)]);
    },

    async ensayo(prog) {
      if (!this.on || this.hecho) return; this.hecho = true; const G = Game, cam = G.camera, C25 = City25, ctx = G.ctx, s = { x: cam.x, y: cam.y, z: cam.zoom, d: G.darkness, t: G.timeOfDay, V: G.vehicles, P: G.particles };
      try {
        // 1) subir a la gráfica cada imagen, a su tamaño
        for (let i = 0; i < this.vivas.length; i++) { ctx.drawImage(this.vivas[i], 0, 0); if (i % 14 === 13) { prog(0.35 * i / this.vivas.length, 'Preparando el arte'); await frame(); } }
        for (const k in DIR_VEH_PACKS) DirVeh.atlas(k); G.buildings.forEach(b => { try { C25.keys(b).forEach(k => k && C25.im(k)); } catch (e) { } }); [0, 1, 2].forEach(c => Conduccion.sprHumo(c)); await pausa(120); for (const k in DIR_VEH_PACKS) DirVeh.atlas(k);
        // 2) todas las calles y todo el mar
        G._gcCap = 40; const CS = 6, R = Math.floor(39 / CS), K = Math.floor(26 / CS);
        for (let r = 0; r <= R; r++) for (let c = 0; c <= K; c++) { const q = r * 100 + c; if (!G._gc[q]) { G._gc[q] = G._gcMake(r, c); G._gcU[q] = 0; } prog(0.35 + 0.3 * (r * (K + 1) + c) / ((R + 1) * (K + 1)), 'Asfaltando calles'); await frame(); }
        for (let i = 0; i < 40 && !C25.shoreReady(ctx); i++) await pausa(40);
        if (C25.shoreReady(ctx)) { C25._shMax = 8; for (let k = 0; k < 8 && k * 512 < WORLD_H; k++) { C25.shoreBake(ctx, k); prog(0.65 + 0.01 * k, 'Llenando el mar'); await frame(); } }
        // 3) ensayo: recorrer el mapa de día y de noche con todo encendido
        const X = [WORLD_X0 + 800, 0, 900, 1800, 2700, 3300], Y = [500, 1300, 2100, 2900, 3500]; let n = 0; cam.zoom = 0.8;
        for (const y of Y) for (const x of X) {
          cam.x = x; cam.y = y; G.darkness = n % 2; G.timeOfDay = n % 2 ? 'NIGHT' : 'DAY';
          G.vehicles = s.V.concat(Golpe.mkVeh('seat131p', x, y, 0, { isPoliceAI: true, isCivilTraffic: false, sirenOn: true, hp: 10 }));
          if (!n) { G.particles = []; G.spawnExplosion(x, y); } Conduccion.humo(x, y, n % 3, 14, 0.6);
          G.render(); n++; prog(0.75 + 0.15 * n / (X.length * Y.length), 'Despertando al barrio'); await frame();
        }
        // 4) estrenar cada local: el tirón al entrar solo salía la primera vez
        G.darkness = 0; const vistos = {}, D = Interior.defs();
        for (const b of G.buildings) {
          if (!D[b.type] || vistos[b.type]) continue; vistos[b.type] = 1;
          try { Object.assign(Interior, { on: true, b, room: D[b.type], t: 0, seen: false, npcs: [], P: { x: Interior.W / 2, y: Interior.H - 30, angle: 0, walkPhase: 0, vx: 0, vy: 0 } }); Int9.extra(D[b.type], b.type); G.render(); await frame(); await frame(); G.render(); } catch (e) { }
          Interior.on = false; prog(0.9 + 0.1 * Object.keys(vistos).length / 14, 'Abriendo los locales'); await frame();
        }
      } catch (e) { console.warn('ensayo', e); }
      Interior.on = false; cam.x = s.x; cam.y = s.y; cam.zoom = s.z; G.darkness = s.d; G.timeOfDay = s.t; G.vehicles = s.V; G.particles = s.P; Conduccion.H = []; cam.shake = 0; G.flashLights = []; G.skidMarks = [];
    },

    // la pantalla dura al menos O.min; si todo está listo antes, se puede entrar con un toque
    async espera(t0, L) {
      const min = this.on ? O.min : Math.min(O.min, 1600); let ya = false; const f = () => { ya = true; };
      if (this.on && performance.now() - t0 < min - 400) { L.msg = document.createElement('div'); L.msg.style.cssText = 'margin-top:16px;font-size:15px;color:#fde68a;cursor:pointer'; L.msg.textContent = 'LISTO · PULSA PARA ENTRAR YA'; L.el.appendChild(L.msg); addEventListener('keydown', f); L.el.addEventListener('pointerdown', f); }
      while (!ya && performance.now() - t0 < min) { L.set(95 + 5 * Math.min(1, (performance.now() - t0) / min), 'Listo'); await pausa(80); }
      removeEventListener('keydown', f); L.set(100, 'Listo'); await pausa(120);
    }
  };

  /* Entrada a un minijuego: fundido a negro mientras llegan SUS imágenes; el minijuego no empieza a contar hasta entonces. */
  const Entrada = {
    on: false, rec: null, el: null,
    async tapa(ims) {
      this.on = true; const e = this.el || (this.el = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'entrada84' }))); e.style.cssText = 'position:fixed;inset:0;z-index:99990;background:#0c0a09;opacity:1;transition:none;pointer-events:none';
      try { await Promise.race([Promise.all(ims.map(i => i.decode().catch(() => { }))), pausa(5000)]); } catch (x) { }
      this.on = false; await frame(); await frame(); e.style.transition = 'opacity .25s'; e.style.opacity = 0;
    },
    pon(M) {
      const st = M.start, lo = M.loop;
      M.start = function (...a) { Entrada.rec = []; let r; try { r = st.apply(this, a); } finally { const q = Entrada.rec; Entrada.rec = null; if (this.on && q.length) Entrada.tapa(q); } return r; };
      M.loop = function (t) { if (Entrada.on && this.on) { this.last = t; return requestAnimationFrame(n => this.loop(n)); } return lo.call(this, t); };
    }
  };
  Object.assign(window, { CargaTotal, Entrada }); [window.Lucha, window.Vigilante, window.Huida, window.Tapper].forEach(M => { if (M && M.start && M.loop) Entrada.pon(M); });
})();
