/* ===== Precarga por cercanía: pide las piezas de los edificios que están cerca de la cámara
   (incluso fuera de pantalla) para que estén cargadas y decodificadas antes de verlas (sin "pop-in"). ===== */
(function () {
  const R = 1500, PER_TICK = 5;
  function tick() {
    if (document.hidden || typeof Game === 'undefined' || !Game.buildings || !Game.camera || (typeof Interior !== 'undefined' && Interior.on)) return;
    if (!City25 || !City25.on) return;
    const cx = Game.camera.x, cy = Game.camera.y; let left = PER_TICK;
    const near = [];
    for (const b of Game.buildings) {
      if (b._pre) continue;
      const d = Math.max(Math.abs(b.x + b.w / 2 - cx), Math.abs(b.y + b.h / 2 - cy));
      if (d < R && City25.active(b)) near.push([d, b]);
    }
    if (!near.length) return;
    near.sort((p, q) => p[0] - q[0]);
    for (const [, b] of near) {
      if (left-- <= 0) break;
      try { City25.keys(b).forEach(k => { if (k) City25.im(k); }); b._pre = 1; } catch (e) { b._pre = 1; }
    }
  }
  setInterval(tick, 400);
})();

/* ===== Regulador de calidad: si el móvil no llega a ~35 fps de forma sostenida, baja la iluminación y quita la lluvia
   (una sola vez por tramo, nunca sube solo). Vale para móvil y PC; no actúa en interiores/menús. ===== */
(function () {
  let last = 0, acc = 0, n = 0, bad = 0, step = 0, t0 = 0;
  function frame(t) {
    requestAnimationFrame(frame);
    const dt = t - last; last = t;
    if (dt > 250 || dt <= 0) { acc = 0; n = 0; return; }              // pausa, pestaña oculta o carga: no cuenta
    if (typeof Game === 'undefined' || !Game.player || (typeof Interior !== 'undefined' && Interior.on) || (typeof MG !== 'undefined' && MG.active)) { acc = 0; n = 0; return; }
    if (document.getElementById('titleScreen') && document.getElementById('titleScreen').style.display !== 'none') { acc = 0; n = 0; return; }
    acc += dt; n++;
    if (acc < 4000) return;                                           // ventanas de 4 s
    const avg = acc / n; acc = 0; n = 0;
    bad = avg > 29 ? bad + 1 : 0;
    if (bad >= 2 && step < 2) {                                       // 8 s seguidos por debajo de ~35 fps
      bad = 0; step++;
      try {
        if (step === 1) { if (Lux.q > 0) { Lux.q = 0; Lux.sync(); } }
        else if (Game.weather === 'RAIN') Game.setWeather('CLEAR');
        showToast('⚙️ Calidad ajustada para ir más fluido');
      } catch (e) {}
    }
  }
  requestAnimationFrame(frame);
})();

/* ===== Calentar la costa antes de llegar: al acercarse a la playa (x > 1900) pide sus materiales/props, crea los patrones,
   los sprites del tranvía y hornea, de uno en uno, las franjas de arena/mar cercanas. Así el primer vistazo al mar no
   carga ni decodifica nada de golpe (antes todo eso ocurría justo al asomar la playa). ===== */
(function () {
  const KEYS = ['materials/p18_arena_seca', 'materials/p18_arena_humeda', 'materials/p18_agua_somera', 'materials/p18_agua_profunda', 'overlays/p18_espuma_4f',
    'props/p18_espigon', 'props/p18_caseta', 'props/p18_lancha', 'props/p18_redes', 'props/p18_sombrilla_roja', 'props/p18_sombrilla_amarilla', 'props/p18_sombrilla_azul'];
  let stage = 0;
  function tick() {
    if (document.hidden || typeof Game === 'undefined' || !Game.camera || !Game.ctx && !Game.canvas) return;
    if (typeof Interior !== 'undefined' && Interior.on) return;
    if (Game.camera.x < 1900 || !City25 || !City25.on) return;
    try {
      const ctx = Game.ctx || Game.canvas.getContext('2d');
      if (stage === 0) { KEYS.forEach(k => City25.im18(k)); City25.tex && City25.tex('losa_piedra'); City25.img._tram22 || (City25.img._tram22 = Object.assign(new Image(), { src: 'assets/vehicles/tram_blau_22.webp' })); stage = 1; return; }
      if (stage === 1) { City25.tramSprite(true); City25.tramSprite(false); stage = 2; return; }
      if (!City25.shoreReady(ctx)) return;                 // los patrones se crean solos al estar cargadas las texturas
      const k0 = Math.max(0, Math.floor((Game.camera.y - 400) / 512)), k1 = Math.min(7, Math.floor((Game.camera.y + 400) / 512));
      for (let k = k0; k <= k1; k++) if (!City25._sh[k]) { City25.shoreBake(ctx, k); return; }   // una franja por tick
    } catch (e) {}
  }
  setInterval(tick, 400);
})();

/* ===== Diagnóstico de rendimiento (F3, o abrir el juego con ?perf): muestra fps, peor frame, tiempo de lógica y de dibujo,
   zona y estado (hora, lluvia, iluminación). Sirve para ver QUÉ se ralentiza y DÓNDE en cada dispositivo. ===== */
(function () {
  let el = null, on = /[?&]perf/.test(location.search), last = 0, fr = [], tU = 0, tR = 0, nU = 0, nR = 0, tL = 0, nL = 0, wrapped = false, shown = 0;
  function wrap() {
    if (wrapped || typeof Game === 'undefined') return; wrapped = true;
    const w = (o, k, add) => { const f = o[k]; if (typeof f !== 'function') return; o[k] = function () { const a = performance.now(); const r = f.apply(this, arguments); add(performance.now() - a); return r; }; };
    w(Game, 'update', d => { tU += d; nU++; });
    w(Game, 'render', d => { tR += d; nR++; });
    if (typeof Lux !== 'undefined') w(Lux, 'render', d => { tL += d; nL++; });
  }
  function frame(t) {
    requestAnimationFrame(frame);
    if (!on) { if (el) el.style.display = 'none'; last = t; return; }
    wrap();
    if (!el) { el = document.createElement('div'); el.style.cssText = 'position:fixed;left:4px;bottom:4px;z-index:99999;background:rgba(0,0,0,.72);color:#9f9;font:10px/1.35 monospace;padding:4px 6px;border-radius:4px;pointer-events:none;white-space:pre'; document.body.appendChild(el); }
    el.style.display = 'block';
    const dt = t - last; last = t; if (dt > 0 && dt < 500) fr.push(dt);
    if (t - shown < 500) return; shown = t;
    const n = fr.length || 1, avg = fr.reduce((a, b) => a + b, 0) / n, mx = Math.max.apply(null, fr.concat([0]));
    const p = (typeof Game !== 'undefined' && Game.player) ? (Game.player.inVehicle || Game.player) : { x: 0, y: 0 };
    el.textContent = (1000 / avg).toFixed(0) + ' fps  medio ' + avg.toFixed(1) + ' ms  peor ' + mx.toFixed(0) + ' ms\n' +
      'lógica ' + (nU ? tU / nU : 0).toFixed(1) + ' ms  dibujo ' + (nR ? tR / nR : 0).toFixed(1) + ' ms  luz ' + (nL ? tL / nL : 0).toFixed(1) + ' ms\n' +
      'x ' + Math.round(p.x) + ' y ' + Math.round(p.y) + '  ' + (Game.timeOfDay || '') + ' ' + (Game.weather || '') + ' luz q' + (typeof Lux !== 'undefined' ? Lux.q : '?') + '\n' +
      'coches ' + (Game.vehicles ? Game.vehicles.length : 0) + '  peatones ' + (Game.peds ? Game.peds.length : 0);
    fr = []; tU = tR = tL = 0; nU = nR = nL = 0;
  }
  requestAnimationFrame(frame);
  addEventListener('keydown', e => { if (e.key === 'F3') { on = !on; e.preventDefault(); } });
})();
