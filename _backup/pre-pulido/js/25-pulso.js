/* ===== PULSO con arte (pack 25) =====
   Sustituye el dibujo del pulso de 08-minijuegos.js (los brazos hechos con código) por las 5 escenas del pack:
   00 empate · 01 gana el protagonista · 02 gana el camionero · 03 victoria · 04 derrota.
   Se funde suavemente entre el empate y la ventaja según la barra; al machacar, la escena tiembla y saltan chispas en las manos.
   La lógica del pulso (upd_pulso) no cambia. */
(function () {
  'use strict';
  const SRC = ['assets/mg/pulso_00.webp', 'assets/mg/pulso_01.webp', 'assets/mg/pulso_02.webp', 'assets/mg/pulso_03.webp', 'assets/mg/pulso_04.webp'];
  const HAND = [[330, 135], [385, 155], [275, 165], [300, 300], [300, 300]];   // dónde están las manos agarradas en cada escena
  let IM = null, FAIL = false;
  const ok = (i) => IM && IM[i] && IM[i].complete && IM[i].naturalWidth;
  // precarga (se pide al arrancar y se decodifica): al abrir el pulso el arte ya está listo
  const load = () => { if (IM) return; IM = SRC.map(s => { const im = new Image(); im.onerror = () => { FAIL = true; }; if (window.warmDecode) warmDecode(im); im.src = s; return im; }); };
  load();
  const boot = () => {
    if (typeof MG === 'undefined' || !MG.drw_pulso) return setTimeout(boot, 300);
    const old = MG.drw_pulso;
    MG.drw_pulso = function (g, S) {
      load();
      if (!ok(0) || !ok(1) || !ok(2)) {
        if (FAIL) return old.call(this, g, S);                       // solo si el arte falla de verdad: el dibujo anterior
        g.fillStyle = '#000'; g.fillRect(0, 0, 640, 380); this.gtxt && this.gtxt(g, 'PREPARANDO LA BARRA...', 320, 190, 16, '#a8a29e'); return;   // mientras llega: fondo negro, no el dibujo hecho con código
      }
      const t = this.now ? this.now() : performance.now() / 1000;
      const sh = S.tap > 0 ? 2.5 : 0, ox = sh ? (Math.random() - 0.5) * sh * 2 : 0, oy = sh ? (Math.random() - 0.5) * sh : 0;
      g.fillStyle = '#000'; g.fillRect(0, 0, 640, 380);
      g.save(); g.translate(ox, oy);
      let hand;
      if (S.done && S.win !== undefined && ok(3) && ok(4)) { g.drawImage(IM[S.win ? 3 : 4], -4, -4, 648, 388); hand = HAND[S.win ? 3 : 4]; }
      else {
        const d = S.pos - 0.5, side = d >= 0 ? 1 : 2, k = Math.max(0, Math.min(1, (Math.abs(d) - 0.04) / 0.22));
        g.drawImage(IM[0], -4, -4, 648, 388);
        if (k > 0) { g.globalAlpha = k; g.drawImage(IM[side], -4, -4, 648, 388); g.globalAlpha = 1; }
        const h0 = HAND[0], h1 = HAND[side]; hand = [h0[0] + (h1[0] - h0[0]) * k, h0[1] + (h1[1] - h0[1]) * k];
      }
      g.restore();
      if (S.tap > 0 && !S.done) { g.save(); g.shadowColor = '#fde047'; g.shadowBlur = 14; g.fillStyle = '#fde047'; for (let i = 0; i < 8; i++) { const a = t * 18 + i * 0.785, r = 30 + Math.sin(t * 40 + i) * 6; g.fillRect(hand[0] + Math.cos(a) * r, hand[1] + Math.sin(a) * r * 0.7, 3, 3); } g.restore(); }
      // barra fina arriba para no tapar las caras
      this.panel(g, 14, 4, 612, 34, 8);
      const bx = 96, bw = 448; this.rr(g, bx, 13, bw, 16, 8); g.fillStyle = '#06080a'; g.fill();
      g.save(); this.rr(g, bx + 1, 14, bw - 2, 14, 7); g.clip();
      const lg = g.createLinearGradient(bx, 0, bx + bw, 0); lg.addColorStop(0, '#2563eb'); lg.addColorStop(1, '#60a5fa'); g.fillStyle = lg; g.fillRect(bx, 14, bw * S.pos, 14);
      const rg = g.createLinearGradient(bx, 0, bx + bw, 0); rg.addColorStop(0, '#f87171'); rg.addColorStop(1, '#991b1b'); g.fillStyle = rg; g.fillRect(bx + bw * S.pos, 14, bw * (1 - S.pos), 14);
      g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(bx, 14, bw, 6); g.restore();
      g.fillStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 8; this.rr(g, bx + bw * S.pos - 3, 9, 6, 24, 3); g.fill(); g.shadowBlur = 0;
      this.gtxt(g, 'TÚ', 30, 27, 13, '#93c5fd', 'left'); this.gtxt(g, 'CAMIONERO', 610, 27, 12, '#fca5a5', 'right');
      this.gtxt(g, `${Math.max(0, Math.ceil(S.time))}s`, 320, 56, 15, '#fde68a');
      if (S.msg) this.gtxt(g, S.msg, 320, 360, 24, '#fff', 'center', '#fbbf24');
      this.vig(g, 0.35);
      this.hint('¡Machaca el toque / ESPACIO lo más rápido que puedas!');
    };
  };
  boot();
})();
