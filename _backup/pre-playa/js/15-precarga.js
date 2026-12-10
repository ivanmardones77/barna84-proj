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
   (una sola vez por tramo, nunca sube solo). No actúa en PC ni en interiores/menús. ===== */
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
    if (!matchMedia('(pointer:coarse)').matches) return;              // solo táctil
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
