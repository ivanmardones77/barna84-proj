/* ===== DIFICULTAD ADAPTATIVA (policía) =====
   Al principio la historia se puede avanzar sin frustrarse: la pasma es más lenta, pega menos, te pierde antes, el calentón
   baja antes y hay un tope de estrellas. Según subes de nivel de campaña, nivel, fama y acto de la saga, todo sube hasta
   la dificultad original. Dif.e (0..1) = progreso. Dif.on = false → comportamiento original. */
(function () {
  'use strict';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const Dif = {
    on: true, _c: 0, _e: 0, chase: false, away: 0, said: false,
    // progreso 0..1: campaña 35 %, nivel 30 %, fama 25 %, saga 10 %. A partir de 0,9 ya es la dificultad completa
    e() {
      if (!this.on) return 1;
      const G = typeof Game !== 'undefined' ? Game : null; if (!G || !G.player) return 0;
      const f = typeof Fama !== 'undefined' ? Fama.stars() : 0, s = typeof Saga !== 'undefined' ? Saga.s || 0 : 0;
      const p = (G.campaignStep || 0) / 4 * 0.35 + (G.getLevel() - 1) / 14 * 0.30 + f / 5 * 0.25 + Math.min(1, s / 5) * 0.10;
      return clamp(p / 0.9, 0, 1);
    },
    cap() { const e = this.e(); return e < 0.30 ? 2 : e < 0.55 ? 3 : e < 0.80 ? 4 : 5; },
    gain() { return lerp(0.5, 1, this.e()); },          // cuánto calentón da cada infracción
    copSpeed() { return lerp(0.72, 1, this.e()); },     // velocidad de las patrullas
    copR() { return lerp(360, 520, this.e()); },        // distancia a la que "te tienen cerca" (si no, el calentón baja)
    decay() { return lerp(2.4, 1, this.e()); },         // velocidad con que baja el calentón
    lostD() { return lerp(520, 800, this.e()); },       // distancia a la que pierden el rastro
    lostT() { return lerp(3, 8, this.e()); },           // segundos fuera de esa distancia antes de rendirse
    dmg() { return lerp(0.45, 1, this.e()); },          // daño que te hace la policía
    label() { const e = this.e(); return e < 0.3 ? 'TRANQUILA' : e < 0.6 ? 'MEDIA' : e < 0.85 ? 'DURA' : 'IMPLACABLE'; },
    tick(dt) {
      const G = Game, P = G.player; if (!P) return;
      const hot = P.calenton >= 1;
      if (hot && !this.chase) { this.chase = true; this.away = 0; this.said = false; }
      if (!hot && this.chase) { this.chase = false; if (this.said || this.away > 0.5) G.notify('✅', 'Has despistado a la policía', 'info'); this.away = 0; }
      if (!hot) return;
      const px = P.inVehicle ? P.inVehicle.x : P.x, py = P.inVehicle ? P.inVehicle.y : P.y, R = this.copR();
      const near = G.vehicles.some(v => v.isPoliceAI && Math.hypot(v.x - px, v.y - py) < R);
      if (near) { this.away = 0; return; }
      this.away += dt;
      if (this.away > 1.2 && !this.said) { this.said = true; G.notify('👀', 'Te han perdido de vista: sigue alejándote y se enfriará', 'info'); }
    }
  };
  window.Dif = Dif;
  const boot = () => {
    if (typeof Game === 'undefined' || !Game.update || !Game.addCalenton) return setTimeout(boot, 300);
    const w = (o, k, fn) => { const f = o[k]; o[k] = function (...a) { return fn.call(this, f, ...a); }; };
    // al sumar calentón: menos por infracción y con tope de estrellas (los sucesos gordos de la historia pueden pasar el tope en 1)
    w(Game, 'addCalenton', function (o, d) {
      if (Dif.on && d > 0) {
        const cap = Dif.cap(), cur = this.player.calenton, big = d >= 3;
        d = big ? d : d * Dif.gain();
        d = Math.min(d, Math.max(0, cap + (big ? 1 : 0) + 0.99 - cur));
        if (d <= 0) return;
      }
      return o.call(this, d);
    });
    w(Game, 'spawnPoliceResponse', function (o, lvl) { return o.call(this, Dif.on ? Math.min(lvl, Dif.cap() + 1) : lvl); });
    w(Game, 'update', function (o, dt) { const r = o.call(this, dt); try { Dif.tick(dt); } catch (e) { } return r; });
    w(Game, 'init', function (o, ...a) { Dif.chase = false; Dif.away = 0; Dif.said = false; return o.apply(this, a); });
  };
  boot();
})();
