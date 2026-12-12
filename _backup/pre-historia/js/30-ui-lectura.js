/* ===== LECTURA Y COMODIDAD DE LA INTERFAZ (móvil y PC) =====
   - Los textos del mundo dibujados en canvas (rótulos, avisos, etiquetas de interiores) salen un 18 % más grandes. Solo en el mundo:
     los minijuegos llevan sus propios tamaños.
   - Los botones secundarios del HUD (hora, lluvia, luces, cine, sonido, pantalla completa, guardar) van tras un ⚙ y se
     recuerda si estaban abiertos. En PC ancho empiezan abiertos; en móvil, cerrados.
   - 🎯 MISIONES: lista de lo que hay para jugar desde el principio, con «marcar en el radar».
   - Aviso de misiones nuevas al empezar una partida nueva.
   Los tamaños de texto del DOM están en css/lectura.css (variable --ui). */
(function () {
  'use strict';
  // ---------- 1. texto de canvas más grande, solo mientras se dibuja el mundo ----------
  const FS = 1.18;
  let scaling = false; const OUT = new Set(), CACHE = new Map();
  const bump = (v) => {
    if (typeof v !== 'string' || OUT.has(v)) return v;
    let r = CACHE.get(v); if (r !== undefined) return r;
    r = v.replace(/(\d+(?:\.\d+)?)px/, (m, n) => { const x = parseFloat(n); return (x >= 8 && x <= 16) ? (Math.min(19, Math.round(x * FS * 10) / 10)) + 'px' : m; });
    if (CACHE.size > 600) CACHE.clear(); CACHE.set(v, r); OUT.add(r); return r;
  };
  try {
    const proto = CanvasRenderingContext2D.prototype, d = Object.getOwnPropertyDescriptor(proto, 'font');
    if (d && d.set && d.get) Object.defineProperty(proto, 'font', { configurable: true, enumerable: d.enumerable, get() { return d.get.call(this); }, set(v) { d.set.call(this, scaling ? bump(v) : v); } });
  } catch (e) { }

  // ---------- 2. HUD: botones secundarios tras el ⚙ ----------
  const KEY = 'barna84_hudmore';
  const wide = () => window.matchMedia && matchMedia('(pointer:fine) and (min-width:1000px)').matches;
  const UIL = {
    hint: false, mark: null,
    more(on) {
      const m = document.getElementById('hudMore'), b = document.getElementById('btnMore'); if (!m) return;
      m.style.display = on ? 'flex' : 'none'; if (b) b.classList.toggle('btn-amber', !!on);
      try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) { }
    },
    toggleMore() { const m = document.getElementById('hudMore'); this.more(!m || m.style.display === 'none'); },
    initMore() { let v = null; try { v = localStorage.getItem(KEY); } catch (e) { } this.more(v === null ? wide() : v === '1'); },

    // ---------- 3. lista de misiones ----------
    row(ico, t, d, st, btn) {
      return `<div style="display:flex;gap:10px;align-items:center;padding:8px 10px;margin:0 0 8px;border:2px solid #574c3f;border-radius:6px;background:rgba(0,0,0,.28)">
        <div style="font-size:26px;flex:none">${ico}</div>
        <div style="flex:1;min-width:0"><div style="font-weight:700;color:#ffb703;font-size:15px">${t}</div><div style="font-size:13px;color:#d6d3d1;line-height:1.35">${d}</div>${st ? `<div class="mono" style="font-size:12px;color:#a8a29e;margin-top:2px">${st}</div>` : ''}</div>
        ${btn || ''}</div>`;
    },
    btnMark(k) { return `<button class="btn-84 btn-blue" style="flex:none;font-size:12px" onclick="UIL.setMark('${k}')">📍 MARCAR</button>`; },
    misiones() {
      if (typeof openModal !== 'function') return;
      let h = '';
      try {
        const E = window.Encargos && Encargos.E, d = E && E.avail && E.avail(), nx = E && E.next && E.next();
        if (d) h += this.row('📞', 'ENCARGO PERSONAL: ' + d.t, 'Tu siguiente encargo personal ya está activo: busca el aro de color en el mundo (flecha del radar).', '');
        else if (nx) h += this.row('📞', 'ENCARGO PERSONAL: ' + nx.t, 'Todavía no está disponible: pide avanzar en la historia o abrir la zona.', '');
        else h += this.row('📞', 'ENCARGOS PERSONALES', 'Has terminado los de este personaje.', '');
      } catch (e) { }
      try { const m = window.HuidaMision; h += this.row('🚗', 'EL GOLPE EXPRÉS', 'Revienta la caja de la sucursal y escapa en coche hasta el piso franco. Puerta lateral de la Caja de Ahorros.', (m.best ? `🏆 Récord ${m.best} PTA · ` : '') + (m.cd > 0 ? `⏳ ${Math.ceil(m.cd)} s` : 'LISTO'), this.btnMark('huida')); } catch (e) { }
      try { const m = window.VigilanteMision; h += this.row('👊', 'EL PISO DE LOS ZETAS', 'Pelea a puñetazos escalera arriba hasta El Teniente, en la Finca La Mina.', (m.done ? `Limpiado ${m.done}× · ` : '') + (m.cd > 0 ? `⏳ ${Math.ceil(m.cd)} s` : 'LISTO'), this.btnMark('zetas')); } catch (e) { }
      try { const m = window.TapperMision; h += this.row('🍺', 'EL CHATO A TOPE', 'Sirve cañas a la clientela antes de que lleguen a la barra. Entra en el Bar El Chato y abre la carta de la barra.', m && m.best ? `🏆 Récord ${m.best}` : '', this.btnMark('chato')); } catch (e) { }
      openModal('🎯 MISIONES Y MINIJUEGOS', '<p style="margin:0 0 8px;font-size:13px;color:#a8a29e">Todo esto se puede jugar ya. «Marcar» pone una flecha en el radar.</p>' + h, '<button class="btn-84 btn-red" style="width:100%" onclick="closeModal()">CERRAR</button>');
    },
    setMark(k) {
      try {
        let p = null, label = '';
        if (k === 'huida') { p = HuidaMision.where(); label = 'Golpe exprés'; }
        else if (k === 'zetas') { p = VigilanteMision.where(); label = 'Piso de los Zetas'; }
        else if (k === 'chato') { const b = Game.buildings.find(o => o.type === 'corrupt_bar'); if (b) { p = { x: b.doorX, y: b.doorY }; label = 'Bar El Chato'; } }
        if (!p) return;
        this.mark = { x: p.x, y: p.y, color: '#38bdf8', label }; closeModal(); showToast('📍 Marcado en el radar: ' + label);
      } catch (e) { }
    }
  };
  window.UIL = UIL;

  const boot = () => {
    if (typeof Game === 'undefined' || !Game.render || !Game.getActiveWaypoint || typeof showToast === 'undefined' || !document.getElementById('hudMore')) return setTimeout(boot, 300);
    const w = (o, k, fn) => { const f = o[k]; o[k] = function (...a) { return fn.call(this, f, ...a); }; };
    w(Game, 'render', function (o, ...a) { scaling = true; try { return o.apply(this, a); } finally { scaling = false; } });
    w(Game, 'getActiveWaypoint', function (o) {
      const m = UIL.mark; if (m) { const q = Game.player.inVehicle || Game.player; if (Math.hypot(q.x - m.x, q.y - m.y) < 90) UIL.mark = null; else return m; }
      return o.call(this);
    });
    w(Game, 'init', function (o, ...a) { UIL.mark = null; UIL.hint = true; return o.apply(this, a); });
    w(Game, 'loadExtra', function (o, e) { UIL.hint = false; return o.call(this, e); });
    UIL.initMore();
    setInterval(() => {
      if (!UIL.hint || !Game.player) return;
      if ((window.Escena && Escena.active) || (document.getElementById('modalOverlay') || {}).style.display === 'flex') return;
      UIL.hint = false; showToast('🎯 Misiones nuevas desde ya: pulsa MISIONES (arriba) para ver dónde están');
    }, 1500);
  };
  boot();
})();
