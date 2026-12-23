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
  const KEY = 'barna84_hudmore2';
  const UIL = {
    hint: false, mark: null,
    more(on) {
      const m = document.getElementById('hudMore'), b = document.getElementById('btnMore'); if (!m) return;
      m.style.display = on ? 'flex' : 'none'; if (b) b.classList.toggle('btn-amber', !!on);
      try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) { }
    },
    toggleMore() { const m = document.getElementById('hudMore'); this.more(!m || m.style.display === 'none'); },
    initMore() { let v = null; try { v = localStorage.getItem(KEY); } catch (e) { } this.more(v === '1'); },

    // ---------- 3. lista de misiones ----------
    row(ico, t, d, st, btn) {
      return `<div style="display:flex;gap:10px;align-items:center;padding:8px 10px;margin:0 0 8px;border:2px solid #574c3f;border-radius:6px;background:rgba(0,0,0,.28)">
        <div style="font-size:26px;flex:none">${ico}</div>
        <div style="flex:1;min-width:0"><div style="font-weight:700;color:#ffb703;font-size:15px">${t}</div><div style="font-size:13px;color:#d6d3d1;line-height:1.35">${d}</div>${st ? `<div class="mono" style="font-size:12px;color:#a8a29e;margin-top:2px">${st}</div>` : ''}</div>
        ${btn || ''}</div>`;
    },
    btnMark(k) { return `<button class="btn-84 btn-blue" style="flex:none;font-size:12px" onclick="UIL.setMark('${k}')">📍 MARCAR</button>`; },
    hist() {   // diario: dónde vas en la historia, qué decidiste y escenas para rever
      const G = Game; let t = '', b = '', st = '';
      try {
        if (G.campaignStep < G.campaignMissions.length) { const m = G.campaignMissions[G.campaignStep]; t = m.title; b = m.brief; st = 'Sigue la flecha del radar hasta el objetivo.'; }
        else if (window.Saga && Saga.ending) { t = 'HISTORIA TERMINADA'; b = 'Has llegado a uno de los finales. Puedes seguir jugando y rever las escenas.'; }
        else if (window.Saga && Saga.M[Saga.s]) { const m = Saga.M[Saga.s]; t = m.t; b = m.b; st = Saga.st ? 'En curso: ' + (Saga.hud() || '') : 'Empieza solo: deja pasar unos segundos o vuelve al Piso Franco.'; }
        else { t = 'HISTORIA'; b = ''; }
      } catch (e) { }
      let h = this.row('📖', t, b, st);
      try { if (window.Dif) h += `<div class="mono" style="margin:-2px 0 8px;font-size:12px;color:#a8a29e">🚔 Mano dura de la policía: <b style="color:#fbbf24">${Dif.label()}</b> · sube con tu nivel, tu fama y la historia.</div>`; } catch (e) { }
      try {
        const F = (window.Historia && Historia.flags) || {}, dec = [];
        if (F.reparto === 'pension') dec.push('pagaste el plazo de la pensión'); else if (F.reparto === 'banda') dec.push('repartiste con el barrio');
        if (F.sobre_quemado) dec.push('quemaste el sobre de Vargas'); else if (F.sobre_guardado) dec.push('guardas el sobre para chantajear a Vargas');
        if (dec.length) h += `<div class="mono" style="margin:-2px 0 8px;font-size:12px;color:#a8a29e">Decisiones: ${dec.join(' · ')}.</div>`;
        const V = Historia.vistas || {}, NM = { prologo: 'Cap. 1', s1: 'Cap. 2', s2: 'Cap. 3', s3: 'Cap. 4', s4: 'Cap. 5', zetas_in: 'Zetas I', zetas_fin: 'Zetas II', golpe_in: 'Golpe I', golpe_fin: 'Golpe II', chato_in: 'El Chato', fin_rey: 'Final', fin_costa: 'Final' };
        const ks = Object.keys(NM).filter(k => V[k]);
        if (ks.length) h += `<div style="margin:0 0 10px"><div class="mono" style="font-size:12px;color:#a8a29e;margin-bottom:4px">🎬 REVER ESCENAS</div>` + ks.map(k => `<button class="btn-84" style="font-size:12px;padding:4px 10px" onclick="closeModal();Escena.play('${k}')">${NM[k]}</button>`).join(' ') + '</div>';
      } catch (e) { }
      return h;
    },
    misiones() {
      if (typeof openModal !== 'function') return;
      let h = this.hist();
      try {
        const E = window.Encargos && Encargos.E, d = E && E.avail && E.avail(), nx = E && E.next && E.next();
        if (d) h += this.row('📞', 'ENCARGO PERSONAL: ' + d.t, 'Tu siguiente encargo personal ya está activo: busca el aro de color en el mundo (flecha del radar).', '');
        else if (nx) h += this.row('📞', 'ENCARGO PERSONAL: ' + nx.t, 'Todavía no está disponible: pide avanzar en la historia o abrir la zona.', '');
        else h += this.row('📞', 'ENCARGOS PERSONALES', 'Has terminado los de este personaje.', '');
      } catch (e) { }
      try { const m = window.HuidaMision; h += this.row('🚗', 'EL GOLPE EXPRÉS', 'Revienta la caja de la sucursal y escapa en coche hasta el piso franco. Puerta lateral de la Caja de Ahorros.', (m.best ? `🏆 Récord ${m.best} PTA · ` : '') + (m.cd > 0 ? `⏳ ${Math.ceil(m.cd)} s` : 'LISTO'), this.btnMark('huida')); } catch (e) { }
      try { const m = window.VigilanteMision; h += this.row('👊', 'EL PISO DE LOS ZETAS', 'Pelea a puñetazos escalera arriba hasta El Teniente, en la Finca La Mina.', (m.done ? `Limpiado ${m.done}× · ` : '') + (m.cd > 0 ? `⏳ ${Math.ceil(m.cd)} s` : 'LISTO'), this.btnMark('zetas')); } catch (e) { }
      try { const m = window.TapperMision; h += this.row('🍺', 'EL CHATO A TOPE', 'Sirve cañas a la clientela antes de que lleguen a la barra. Entra en el Bar El Chato y abre la carta de la barra.', m && m.best ? `🏆 Récord ${m.best}` : '', this.btnMark('chato')); } catch (e) { }
      try { h += Pedidos.fila(this); } catch (e) { }
      openModal('🎯 HISTORIA Y MISIONES', '<p style="margin:0 0 8px;font-size:13px;color:#a8a29e">Todo esto se puede jugar ya. «Marcar» pone una flecha en el radar.</p>' + h, '<button class="btn-84 btn-red" style="width:100%" onclick="closeModal()">CERRAR</button>');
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
    // en móvil los avisos duran menos y solo caben 2 (el CSS oculta los más viejos): no tapan la acción
    w(Game, 'notify', function (o, ...a) {
      const r = o.apply(this, a), box = document.getElementById('avisoStack');
      if (box && box.lastChild && (window.innerHeight <= 480 || window.innerWidth <= 700)) {
        const el = box.lastChild; setTimeout(() => el.classList.add('out'), 2300); setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 2900);
      }
      return r;
    });
    w(Game, 'init', function (o, ...a) { UIL.mark = null; UIL.hint = true; return o.apply(this, a); });
    UIL.initMore();
    // misiones especiales con su escena: antes de la primera vez (y tras ganarla, si tiene final)
    const esc = (M, Eng, idIn, idFin) => {
      if (!M || !Eng || !window.Escena || !window.Historia) return;
      const og = M.go; M.go = function (...a) { const run = () => og.apply(this, a); if (!Historia.vistas[idIn] && !Escena.active) { Historia.vistas[idIn] = 1; Escena.play(idIn, run); } else run(); };
      if (!idFin) return; const os = Eng.start; Eng.start = function (cfg) {
        if (cfg && cfg.onEnd && !cfg.__esc) { const e = cfg.onEnd; cfg.__esc = 1; cfg.onEnd = (win, info) => { try { e(win, info); } finally { if (win && !Historia.vistas[idFin]) { Historia.vistas[idFin] = 1; setTimeout(() => { try { Escena.play(idFin); } catch (x) { } }, 700); } } }; }
        return os.call(this, cfg);
      };
    };
    try { esc(window.VigilanteMision, window.Vigilante, 'zetas_in', 'zetas_fin'); esc(window.HuidaMision, window.Huida, 'golpe_in', 'golpe_fin'); esc(window.TapperMision, window.Tapper, 'chato_in', null); } catch (e) { console.error(e); }
    w(Game, 'loadExtra', function (o, e) { const r = o.call(this, e); UIL.hint = false; UIL.recap = true; return r; });
    setInterval(() => {
      if (UIL.recap && Game.player && !(window.Escena && Escena.active) && (document.getElementById('modalOverlay') || {}).style.display !== 'flex') {
        UIL.recap = false; try { const G = Game, m = G.campaignStep < G.campaignMissions.length ? G.campaignMissions[G.campaignStep].hudText : (window.Saga && Saga.hud && Saga.hud()); if (m) showToast('📖 DONDE LO DEJASTE: ' + m); } catch (e) { }
        return;
      }
      if (!UIL.hint || !Game.player) return;
      if ((window.Escena && Escena.active) || (document.getElementById('modalOverlay') || {}).style.display === 'flex') return;
      const box = document.getElementById('avisoStack'); if (box && box.children.length) return;   // de uno en uno
      UIL.hint = false; showToast('🎯 En MISIONES tienes todo lo que se mueve por el barrio');
    }, 1500);
  };
  boot();
})();
