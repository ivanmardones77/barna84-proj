/* ===== ATROPELLOS: arte propio para cuerpos y sangre (assets/atropellos/) =====
   Sustituye el dibujo procedural de cadáveres y charcos por los sprites. Si algo no carga, el motor usa el dibujo antiguo.
   Los cuerpos se dibujan tumbados y solo se espejan según la dirección del golpe (girarlos del todo los pondría boca abajo). */
(function () {
  'use strict';
  const B = 'assets/atropellos/', cache = {};
  const img = (k) => { let i = cache[k]; if (!i) { i = cache[k] = warmDecode(new Image()); i.decoding = 'async'; i.src = B + k + '.webp'; } return i.complete && i.naturalWidth ? i : null; };
  ['cuerpo_1', 'cuerpo_2', 'cuerpo_3', 'cuerpo_4', 'sangre_1', 'sangre_2', 'sangre_3', 'sangre_4', 'sangre_arrastre'].forEach(img);
  // cada sprite mira a la izquierda (cabeza a la izquierda) salvo la vecina
  const HEAD_LEFT = { 1: true, 2: false, 3: true, 4: true };
  const pickBody = (role) => role === 'police' ? 3 : role === 'rival' ? 4 : role === 'quinqui' ? [1, 4, 2][(Math.random() * 3) | 0] : [1, 2][(Math.random() * 2) | 0];
  window.Atr = {
    drawBody(ctx, c) {
      if (!c.bv) c.bv = pickBody(c.role);
      const im = img('cuerpo_' + c.bv); if (!im) return false;
      const right = Math.cos(c.angle) >= 0, flip = HEAD_LEFT[c.bv] ? right : !right, S = 0.34;
      ctx.save(); ctx.rotate(Math.sin(c.angle) * 0.3 * (right ? 1 : -1));
      if (flip) ctx.scale(-1, 1);
      ctx.drawImage(im, -96 * S, -112 * S, 192 * S, 192 * S);
      ctx.restore(); return true;
    },
    drawPool(ctx, g, R) {
      if (!g.sv) g.sv = 1 + ((Math.random() * 4) | 0);
      const im = img('sangre_' + g.sv); if (!im) return false;
      const S = (R * 2.6) / 100; ctx.drawImage(im, -96 * S, -96 * S, 192 * S, 192 * S); return true;
    },
    drawDrag(ctx, g) {
      const im = img('sangre_arrastre'); if (!im) return false;
      const S = (g.r || 40) / 80; ctx.drawImage(im, -96 * S, -98 * S, 192 * S, 192 * S); return true;
    }
  };
})();
