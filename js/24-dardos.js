/* ===== DARDOS: duelo de bar a 3 rondas =====
   Sustituye el minijuego de dardos de 08-minijuegos.js (mismos nombres init/upd/drw_darts, mismo resultado {win, mult, bet, score}).
   - Diana dibujada con medidas reales (bull 6,35 · 15,9 · triple 99-107 · doble 162-170 mm) y pintada una vez en alta resolución:
     lo que ves es exactamente lo que puntúa.
   - Apuntar: arrastra (el dedo mueve la mira como un trackpad, no la tapa), ratón encima, o flechas/WASD.
     Mantener pulsado = aguantar la respiración: el pulso se calma ~1 s y luego empieza a temblar más. Soltar = lanzar.
     Con alcohol en el cuerpo (bar) tiembla más.
   - Duelo: 3 rondas de 3 dardos contra un rival del bar que tira a T20 o a la diana según la apuesta.
     Gana el que más sume: ×2 la apuesta; con 180 en una ronda o 300+ en total, ×4; empate, recuperas la apuesta. */
(function () {
  'use strict';
  const CX = 404, CY = 202, K = 0.775;            // centro de la diana y px por mm
  const SEQ = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
  const RIV = [['EL TUERTO', 0.95], ['PACO "EL FINO"', 0.75], ['LA PEPA', 0.6], ['EL CAMPEÓN DEL BARRIO', 0.42]];
  const rnd = (a, b) => a + Math.random() * (b - a), gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2832 * v); };
  const sfx = (f, t, d, v, s) => { try { AudioEngine.playOneShot(f, t, d, v, s); } catch (e) { } };

  // puntuación de un punto (px relativos al centro)
  const score = (dx, dy) => {
    const d = Math.hypot(dx, dy) / K;
    if (d <= 6.35) return { p: 50, t: 'DIANA', m: 2 };
    if (d <= 15.9) return { p: 25, t: 'BULL', m: 1 };
    if (d > 170) return { p: 0, t: 'FUERA', m: 0 };
    let a = Math.atan2(dy, dx) + Math.PI / 2 + Math.PI / 20; a = ((a % 6.2832) + 6.2832) % 6.2832;
    const n = SEQ[Math.floor(a / (Math.PI / 10)) % 20];
    if (d >= 99 && d <= 107) return { p: n * 3, t: 'T' + n, m: 3 };
    if (d >= 162) return { p: n * 2, t: 'D' + n, m: 2 };
    return { p: n, t: String(n), m: 1 };
  };
  // punto (px) del centro de un sector: tri = 'T' | 'D' | '' ; n = número
  const target = (n, ring) => {
    if (n === 50) return { x: 0, y: 0 };
    const i = SEQ.indexOf(n), a = -Math.PI / 2 + i * Math.PI / 10, r = (ring === 'T' ? 103 : ring === 'D' ? 166 : 135) * K;
    return { x: Math.cos(a) * r, y: Math.sin(a) * r };
  };

  let board = null;
  const paintBoard = (S) => {
    const R = 215 * K, c = document.createElement('canvas'); c.width = c.height = Math.ceil(R * 2 * S); const g = c.getContext('2d');
    g.scale(S, S); g.translate(R, R);
    // mueble y anillo de números
    g.fillStyle = '#111'; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill();
    g.strokeStyle = '#3a2614'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, R - 1.5, 0, 7); g.stroke();
    const seg = (r0, r1, a0, a1, col) => { g.fillStyle = col; g.beginPath(); g.arc(0, 0, r1, a0, a1); g.arc(0, 0, r0, a1, a0, true); g.closePath(); g.fill(); };
    for (let i = 0; i < 20; i++) {
      const a0 = -Math.PI / 2 - Math.PI / 20 + i * Math.PI / 10, a1 = a0 + Math.PI / 10, dark = i % 2 === 0;
      const base = dark ? '#191716' : '#efe2bf', ring = dark ? '#c3172b' : '#0b7a3b';
      seg(15.9 * K, 99 * K, a0, a1, base); seg(99 * K, 107 * K, a0, a1, ring); seg(107 * K, 162 * K, a0, a1, base); seg(162 * K, 170 * K, a0, a1, ring);
    }
    g.fillStyle = '#0b7a3b'; g.beginPath(); g.arc(0, 0, 15.9 * K, 0, 7); g.fill();
    g.fillStyle = '#c3172b'; g.beginPath(); g.arc(0, 0, 6.35 * K, 0, 7); g.fill();
    // textura de sisal
    let seed = 3; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    g.save(); g.beginPath(); g.arc(0, 0, 170 * K, 0, 7); g.clip();
    for (let i = 0; i < 2600; i++) { const rr = Math.sqrt(r()) * 170 * K, a = r() * 6.2832; g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.10)' : 'rgba(255,255,255,.07)'; g.fillRect(Math.cos(a) * rr, Math.sin(a) * rr, 0.8, 0.8); }
    g.restore();
    // araña metálica
    g.strokeStyle = 'rgba(205,210,215,.85)'; g.lineWidth = 0.7;
    [6.35, 15.9, 99, 107, 162, 170].forEach(m => { g.beginPath(); g.arc(0, 0, m * K, 0, 7); g.stroke(); });
    for (let i = 0; i < 20; i++) { const a = -Math.PI / 2 - Math.PI / 20 + i * Math.PI / 10; g.beginPath(); g.moveTo(Math.cos(a) * 15.9 * K, Math.sin(a) * 15.9 * K); g.lineTo(Math.cos(a) * 170 * K, Math.sin(a) * 170 * K); g.stroke(); }
    // números
    g.fillStyle = '#f5f5f4'; g.font = `bold ${Math.round(19 * K * 1.1)}px "Chakra Petch", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < 20; i++) { const a = -Math.PI / 2 + i * Math.PI / 10; g.save(); g.translate(Math.cos(a) * 192 * K, Math.sin(a) * 192 * K); g.rotate(a + Math.PI / 2); if (a > 0 && a < Math.PI) g.rotate(Math.PI); g.fillText(SEQ[i], 0, 0); g.restore(); }
    g.strokeStyle = 'rgba(205,210,215,.6)'; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, 178 * K, 0, 7); g.stroke();
    return { c, R };
  };

  const D = {
    init(o) {
      const lvl = o.bet >= 300 ? 3 : o.bet >= 150 ? 2 : o.bet >= 80 ? 1 : 0, rv = RIV[lvl];
      return { bet: o.bet, round: 1, turn: 'p', n: 0, my: [0, 0, 0], op: [0, 0, 0], darts: [], fly: null, msg: '', msgT: 0, rival: rv[0], skill: rv[1], lvl,
        aim: { x: 0, y: -40 }, hold: 0, t: rnd(0, 50), ph: [rnd(0, 6), rnd(0, 6), rnd(0, 6), rnd(0, 6)], wait: 1.2, over: 0, pull: 0, best: 0, ai: null, lastPtr: null, keys: {}, steady: false, dirty: false };
    },
    sway(S, mult) {
      const t = S.t, p = S.ph, alc = (window.Bar && Bar.alc) || 0, amp = (9 + S.lvl * 1.5 + alc * 0.22) * mult;
      return { x: (Math.sin(t * 1.3 + p[0]) * 0.6 + Math.sin(t * 2.9 + p[1]) * 0.4) * amp, y: (Math.sin(t * 1.7 + p[2]) * 0.6 + Math.sin(t * 3.4 + p[3]) * 0.4) * amp };
    },
    steadyMult(h) { return h <= 0 ? 1 : h < 0.7 ? 1 - 0.7 * (h / 0.7) : h < 1.6 ? 0.3 : Math.min(2.2, 0.3 + (h - 1.6) * 1.3); },
    throwAt(S, x, y, who) {
      S.fly = { x0: 320, y0: 420, x, y, t: 0, who }; sfx(520, 'triangle', 0.06, 0.03, 260);
    },
    land(S) {
      const f = S.fly; S.fly = null; const sc = score(f.x, f.y); S.darts.push({ x: f.x, y: f.y, who: f.who, w: 0.35, a: rnd(-0.25, 0.15) });
      const arr = f.who === 'p' ? S.my : S.op; arr[S.round - 1] += sc.p; S.n++;
      S.msg = sc.p ? `${sc.t} · ${sc.p}` : 'FUERA'; S.msgT = 1; S.msgCol = sc.m === 3 ? '#fde047' : sc.p >= 50 ? '#f87171' : sc.p ? '#86efac' : '#a8a29e';
      if (sc.p) sfx(sc.m === 3 || sc.p >= 50 ? 880 : 300, 'square', 0.07, 0.06, 140); else sfx(120, 'sawtooth', 0.12, 0.05, 60);
      if (S.n >= 3) {
        const tot = arr[S.round - 1]; if (f.who === 'p') S.best = Math.max(S.best, tot);
        if (tot === 180) { S.msg = '¡¡CIENTO OCHENTA!!'; S.msgT = 2; S.msgCol = '#fde047'; sfx(660, 'square', 0.4, 0.06, 1320); }
        else if (tot >= 100) { S.msg = `¡TON! ${tot}`; S.msgT = 1.4; }
        S.wait = 1.3; S.pull = 1;
      } else S.wait = 0.35;
    },
    next(S) {
      S.darts = []; S.n = 0; S.pull = 0; S.hold = 0;
      if (S.turn === 'p') { S.turn = 'o'; S.ai = null; S.wait = 0.6; return; }
      if (S.round >= 3) {
        const a = S.my.reduce((x, y) => x + y, 0), b = S.op.reduce((x, y) => x + y, 0);
        S.over = 2.2; S.win = a >= b; S.mult = a > b ? ((S.my.includes(180) || a >= 300) ? 4 : 2) : (a === b ? 1 : 0);
        S.msg = a > b ? `¡GANAS ${a} A ${b}!` : a === b ? `EMPATE A ${a}` : `PIERDES ${a} A ${b}`; S.msgT = 2.4; S.msgCol = a >= b ? '#86efac' : '#fca5a5';
        return;
      }
      S.round++; S.turn = 'p'; S.wait = 0.6; S.msg = 'RONDA ' + S.round; S.msgT = 1; S.msgCol = '#fde68a';
    },
    update(dt, S) {
      const M = MG, P = M.ptr; S.t += dt; S.msgT -= dt;
      S.darts.forEach(d => d.w = Math.max(0, d.w - dt));
      if (S.over) { S.over -= dt; if (S.over <= 0) M.end({ win: S.win, mult: S.mult || 0, bet: S.bet, score: S.my.reduce((x, y) => x + y, 0) }); return; }
      if (S.fly) { S.fly.t += dt / 0.26; if (S.fly.t >= 1) this.land(S); return; }
      if (S.wait > 0) { S.wait -= dt; if (S.wait <= 0 && S.pull) this.next(S); return; }
      if (S.turn === 'o') return this.aiTick(dt, S);
      // ---- turno del jugador ----
      const kx = (S.keys.right ? 1 : 0) - (S.keys.left ? 1 : 0), ky = (S.keys.down ? 1 : 0) - (S.keys.up ? 1 : 0);
      if (kx || ky) { S.aim.x += kx * 170 * dt; S.aim.y += ky * 170 * dt; }
      if (P.jd) S.lastPtr = { x: P.x, y: P.y };
      if (P.down && S.lastPtr) { S.aim.x += (P.x - S.lastPtr.x) * 0.9; S.aim.y += (P.y - S.lastPtr.y) * 0.9; S.lastPtr = { x: P.x, y: P.y }; }
      else if (!P.down && !kx && !ky && S.hover && (Math.abs(P.x - S.hover.x) + Math.abs(P.y - S.hover.y) > 0.5)) { S.aim.x = P.x - CX; S.aim.y = P.y - CY; }
      S.hover = { x: P.x, y: P.y };
      const lim = 200 * K; const m = Math.hypot(S.aim.x, S.aim.y); if (m > lim) { S.aim.x *= lim / m; S.aim.y *= lim / m; }
      const holding = P.down || M.act; if (holding) S.hold += dt; else if (!S.released) S.hold = Math.max(0, S.hold - dt * 2);
      const release = P.ju || (S.wasAct && !M.act); S.wasAct = M.act;
      if (release) { const sw = this.sway(S, this.steadyMult(S.hold)); S.hold = 0; S.lastPtr = null; this.throwAt(S, S.aim.x + sw.x + gauss() * 2.5, S.aim.y + sw.y + gauss() * 2.5, 'p'); }
    },
    aiTick(dt, S) {
      if (!S.ai) {
        const left = 3 - S.n, need = (S.my[S.round - 1] || 0), sk = S.skill;
        const goBull = S.lvl >= 3 && Math.random() < 0.2, tg = goBull ? target(50) : target(20, 'T');
        S.ai = { tx: tg.x, ty: tg.y, x: S.aim.x, y: S.aim.y, t: 0, dur: rnd(0.9, 1.5) };
      }
      const a = S.ai; a.t += dt; const k = Math.min(1, a.t / a.dur), e = k * k * (3 - 2 * k);
      S.aim.x = a.x + (a.tx - a.x) * e; S.aim.y = a.y + (a.ty - a.y) * e;
      if (a.t >= a.dur + 0.25) { const sk = S.skill * 11 * K * 2.2; S.ai = null; this.throwAt(S, a.tx + gauss() * sk, a.ty + gauss() * sk, 'o'); }
    },
    dart(g, x, y, col, s, ang, wob) {
      g.save(); g.translate(x, y); g.rotate(-0.55 + (ang || 0) + Math.sin((wob || 0) * 60) * wob * 0.6); g.scale(s, s);
      g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(6, 8, 14, 3, 0.3, 0, 7); g.fill();
      g.strokeStyle = '#d1d5db'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -7); g.stroke();
      const br = g.createLinearGradient(-3, 0, 3, 0); br.addColorStop(0, '#6b7280'); br.addColorStop(0.5, '#e5e7eb'); br.addColorStop(1, '#4b5563');
      g.fillStyle = br; g.fillRect(-2.6, -21, 5.2, 14); g.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 4; i++) g.fillRect(-2.6, -19 + i * 3, 5.2, 1);
      g.fillStyle = '#1f2937'; g.fillRect(-1, -29, 2, 8);
      g.fillStyle = col; g.beginPath(); g.moveTo(0, -27); g.lineTo(-8, -38); g.lineTo(-7, -27); g.closePath(); g.fill(); g.beginPath(); g.moveTo(0, -27); g.lineTo(8, -38); g.lineTo(7, -27); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(0, -27); g.lineTo(-8, -38); g.lineTo(-5, -35); g.closePath(); g.fill();
      g.restore();
    },
    draw(g, S) {
      const M = MG, t = S.t;
      // fondo: pared de bar
      const bg = g.createRadialGradient(CX, 40, 30, CX, 220, 460); bg.addColorStop(0, '#5a3f28'); bg.addColorStop(1, '#0d0907'); g.fillStyle = bg; g.fillRect(0, 0, 640, 380);
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; for (let x = 0; x < 640; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 380); g.stroke(); }
      g.fillStyle = 'rgba(255,255,255,.03)'; for (let x = 0; x < 640; x += 80) g.fillRect(x, 0, 40, 380);
      if (MGI.ok('mg_darts_bg')) g.drawImage(MGI.mg_darts_bg, 0, 0, 640, 380);
      // diana
      const S2 = Math.max(2, (M.R || 1) * 1.5); if (!board || board.s !== S2) { board = paintBoard(S2); board.s = S2; }
      g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.arc(CX + 8, CY + 10, board.R + 4, 0, 7); g.fill();
      g.drawImage(board.c, CX - board.R, CY - board.R, board.R * 2, board.R * 2);
      const lg = g.createRadialGradient(CX - 40, CY - 90, 10, CX, CY, 260); lg.addColorStop(0, 'rgba(255,236,190,.16)'); lg.addColorStop(1, 'rgba(0,0,0,.18)'); g.fillStyle = lg; g.beginPath(); g.arc(CX, CY, board.R, 0, 7); g.fill();
      // dardos clavados
      S.darts.forEach(d => this.dart(g, CX + d.x, CY + d.y, d.who === 'p' ? '#3b82f6' : '#ef4444', 1, d.a, d.w));
      // mira
      if (!S.fly && !S.over && (S.wait <= 0 || S.turn === 'o')) {
        const sw = S.turn === 'p' ? this.sway(S, this.steadyMult(S.hold)) : { x: Math.sin(t * 9) * 1.5, y: Math.cos(t * 7) * 1.5 }, x = CX + S.aim.x + sw.x, y = CY + S.aim.y + sw.y;
        const col = S.turn === 'p' ? (S.hold > 1.6 ? '#f87171' : S.hold > 0.5 ? '#86efac' : '#67e8f9') : '#fca5a5';
        g.save(); g.shadowColor = col; g.shadowBlur = 10; g.strokeStyle = col; g.lineWidth = 2;
        g.beginPath(); g.arc(x, y, 9, 0, 7); g.moveTo(x - 18, y); g.lineTo(x - 5, y); g.moveTo(x + 5, y); g.lineTo(x + 18, y); g.moveTo(x, y - 18); g.lineTo(x, y - 5); g.moveTo(x, y + 5); g.lineTo(x, y + 18); g.stroke();
        if (S.turn === 'p' && S.hold > 0) { g.lineWidth = 3; g.beginPath(); g.arc(x, y, 14, -Math.PI / 2, -Math.PI / 2 + Math.min(1, S.hold / 1.6) * 6.283); g.stroke(); }
        g.restore();
        if (S.turn === 'p') { const sc = score(S.aim.x, S.aim.y); M.gtxt ? M.gtxt(g, sc.p ? sc.t : '—', x + 24, y - 14, 12, '#e7e5e4', 'left') : 0; }
      }
      // dardo en vuelo
      if (S.fly) { const f = S.fly, k = Math.min(1, f.t), e = 1 - Math.pow(1 - k, 2), x = f.x0 + (CX + f.x - f.x0) * e, y = f.y0 + (CY + f.y - f.y0) * e - Math.sin(k * Math.PI) * 40; this.dart(g, x, y, f.who === 'p' ? '#3b82f6' : '#ef4444', 2.4 - 1.4 * e, -0.3 * (1 - e)); }
      // pizarra de tiza
      const px = 14, py = 14; g.fillStyle = '#1f2a24'; g.fillRect(px, py, 178, 186); g.strokeStyle = '#6b4423'; g.lineWidth = 6; g.strokeRect(px, py, 178, 186);
      g.fillStyle = 'rgba(255,255,255,.04)'; for (let i = 0; i < 12; i++) g.fillRect(px + 8 + i * 13, py + 6, 6, 172);
      const chalk = (txt, x, y, s, col, al) => { g.font = `bold ${s}px "Chakra Petch",sans-serif`; g.textAlign = al || 'left'; g.fillStyle = col || '#f5f5f4'; g.fillText(txt, x, y); };
      chalk('DUELO DE DARDOS', px + 89, py + 22, 13, '#fde68a', 'center');
      chalk('TÚ', px + 70, py + 44, 12, '#93c5fd', 'center'); chalk(S.rival.length > 9 ? S.rival.split(' ').pop().replace(/"/g, '') : S.rival, px + 140, py + 44, 11, '#fca5a5', 'center');
      for (let r = 0; r < 3; r++) { const y = py + 68 + r * 26, cur = r === S.round - 1; chalk('R' + (r + 1), px + 12, y, 12, cur ? '#fde68a' : '#a8a29e'); chalk(r <= S.round - 1 ? String(S.my[r]) : '·', px + 70, y, 15, '#e0f2fe', 'center'); chalk(r < S.round - 1 || (cur && S.turn === 'o') ? String(S.op[r]) : '·', px + 140, y, 15, '#fee2e2', 'center'); }
      g.strokeStyle = 'rgba(245,245,244,.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(px + 10, py + 150); g.lineTo(px + 168, py + 150); g.stroke();
      chalk(String(S.my.reduce((a, b) => a + b, 0)), px + 70, py + 172, 18, '#93c5fd', 'center'); chalk(String(S.op.reduce((a, b) => a + b, 0)), px + 140, py + 172, 18, '#fca5a5', 'center');
      // dardos que quedan y turno
      chalk(S.turn === 'p' ? 'TE TOCA' : 'TIRA ' + S.rival, px + 89, py + 214, 12, S.turn === 'p' ? '#86efac' : '#fca5a5', 'center');
      for (let i = 0; i < 3; i++) { g.globalAlpha = i < 3 - S.n ? 1 : 0.2; this.dart(g, px + 52 + i * 34, py + 266, S.turn === 'p' ? '#3b82f6' : '#ef4444', 1.1, 0.55); } g.globalAlpha = 1;
      chalk('×2 si ganas · ×4 con 180 o 300+', px + 89, py + 300, 10, '#a8a29e', 'center');
      // mensajes
      if (S.msgT > 0 && S.msg) { g.save(); g.globalAlpha = Math.min(1, S.msgT * 2); const fs = S.msg.length > 12 ? 18 : 24; g.font = `bold ${fs}px "Chakra Petch",sans-serif`; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#000'; g.strokeText(S.msg, 103, 350); g.fillStyle = S.msgCol || '#fff'; g.fillText(S.msg, 103, 350); g.restore(); }
      M.hint(S.turn === 'p' ? 'Arrastra para apuntar (o flechas). Mantén pulsado para aguantar el pulso y SUELTA para lanzar. Si aguantas demasiado, tiembla.' : `Tira ${S.rival}…`);
    }
  };

  const boot = () => {
    if (typeof MG === 'undefined') return setTimeout(boot, 300);
    MG.init_darts = function (o) { return D.init(o); };
    MG.upd_darts = function (dt, S) { return D.update(dt, S); };
    MG.drw_darts = function (g, S) { return D.draw(g, S); };
    // teclas mantenidas (antes que el capturador de MG, que corta la propagación)
    const KM = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down' };
    window.addEventListener('keydown', e => { if (MG.active && MG.type === 'darts' && MG.S && KM[e.code]) MG.S.keys[KM[e.code]] = true; }, true);
    window.addEventListener('keyup', e => { if (MG.active && MG.type === 'darts' && MG.S && KM[e.code]) MG.S.keys[KM[e.code]] = false; }, true);
  };
  window.Dardos = D;
  boot();
})();
