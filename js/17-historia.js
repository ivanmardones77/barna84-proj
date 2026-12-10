/* ===== MODO HISTORIA: escenas de texto + sonido con sabor a los 80 (Escena) y su guion (Historia) =====
   - Escena.play(id, cb): reproduce una escena a pantalla completa (bandas negras, fecha tipo telediario, texto que se escribe
     con pitidos de máquina, ruidos de fondo sintetizados). Toque / Espacio / Enter = avanzar, SALTAR = terminar la escena.
   - Historia: engancha las escenas a los hitos de la campaña que ya existe (Game.campaignStep) y a los finales de la saga.
     No cambia las misiones: solo las cuenta. Guarda qué escenas has visto y tus decisiones en la partida (saveExtra/loadExtra).
   Para añadir escenas: edita ESCENAS (datos). Línea = { w: quién habla, t: texto, s: sonido opcional }.        */
(function () {
  'use strict';
  const w = (obj, k, fn) => { const o = obj[k]; obj[k] = function (...a) { return fn.call(this, o, ...a); }; };

  // ----- colores de quien habla -----
  const COL = { NARRADOR: '#d6d3d1', MERCHE: '#f472b6', 'ÁNGEL': '#fbbf24', TONI: '#fb923c', PACO: '#a3e635', VARGAS: '#f87171', RADIO: '#7dd3fc', TELE: '#7dd3fc', TÚ: '#ffffff' };

  // ----- sonidos sintetizados (sin archivos) -----
  const Snd = {
    ac() { try { if (typeof AudioEngine === 'undefined') return null; AudioEngine.init(); return AudioEngine.ctx && AudioEngine.master ? AudioEngine : null; } catch (e) { return null; } },
    tone(f0, f1, dur, type, vol, delay) {
      const A = this.ac(); if (!A) return; const c = A.ctx, t = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
      o.type = type || 'square'; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
      g.gain.setValueAtTime(vol || 0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(A.master); o.start(t); o.stop(t + dur + 0.02);
    },
    noise(dur, lo, hi, vol, delay) {
      const A = this.ac(); if (!A) return; const c = A.ctx, t = c.currentTime + (delay || 0), n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = (lo + hi) / 2; f.Q.value = 0.8;
      g.gain.setValueAtTime(vol || 0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(A.master); s.start(t);
    },
    play(k) {
      switch (k) {
        case 'tecla': this.tone(1500 + Math.random() * 300, 900, 0.03, 'square', 0.025); break;
        case 'campana': this.tone(2200, 2200, 0.05, 'sine', 0.05); this.tone(2200, 2200, 0.25, 'sine', 0.03, 0.06); break;      // fin de línea de máquina
        case 'radio': this.noise(0.5, 800, 3200, 0.05); this.tone(900, 700, 0.12, 'sawtooth', 0.02, 0.1); break;
        case 'estatica': this.noise(0.9, 500, 6000, 0.05); break;
        case 'sirena': for (let i = 0; i < 4; i++) { this.tone(650, 900, 0.4, 'sine', 0.045, i * 0.8); this.tone(900, 650, 0.4, 'sine', 0.045, i * 0.8 + 0.4); } break;
        case 'motor': this.tone(55, 120, 1.1, 'sawtooth', 0.06); this.noise(1.1, 80, 400, 0.04); break;
        case 'frenazo': this.noise(0.8, 1500, 5000, 0.07); this.tone(900, 300, 0.7, 'sawtooth', 0.025); break;
        case 'claxon': this.tone(440, 440, 0.35, 'square', 0.05); this.tone(349, 349, 0.35, 'square', 0.05); break;
        case 'cinta': this.tone(500, 40, 0.8, 'sawtooth', 0.05); this.noise(0.6, 200, 900, 0.03); break;
        case 'puerta': this.noise(0.12, 100, 700, 0.12); this.tone(120, 60, 0.18, 'sine', 0.1); break;
        case 'disparo': this.noise(0.25, 200, 3000, 0.16); this.tone(160, 40, 0.25, 'sawtooth', 0.08); break;
        case 'telefono': for (let i = 0; i < 3; i++) { this.tone(1300, 1300, 0.12, 'square', 0.035, i * 0.5); this.tone(1000, 1000, 0.12, 'square', 0.035, i * 0.5 + 0.14); } break;
        case 'monedas': for (let i = 0; i < 4; i++) this.tone(2400 + i * 200, 2400 + i * 200, 0.08, 'triangle', 0.05, i * 0.07); break;
        case 'bajo': this.tone(65, 65, 0.5, 'triangle', 0.1); this.tone(98, 98, 0.5, 'triangle', 0.08, 0.5); break;      // golpe musical tipo "capítulo"
      }
    }
  };

  // ----- guion -----
  // cap: tarjeta de capítulo. Cada línea puede llevar s: 'sonido'. opcion: decisión que cambia algo del juego.
  const ESCENAS = {
    prologo: {
      cap: ['CAPÍTULO 1', 'SE ACABÓ EL PLAZO'], fecha: 'BARCELONA · 23 DE OCTUBRE DE 1984', lugar: 'Pensión Las Tres Gracias · Poble Sec', amb: 'radio',
      lineas: [
        { w: 'RADIO', t: '…y en Cataluña, el otoño ha entrado con fuerza. Dicen que los alquileres también.', s: 'radio' },
        { w: 'NARRADOR', t: 'La pensión de la madre de Merche tiene doce habitaciones, tres goteras y una carta del banco encima de la nevera.' },
        { w: 'MERCHE', t: 'Fin de año. Si no pagamos el plazo, mi madre duerme en el sofá de mi tía en Badalona. Y mi tía huele a coliflor.' },
        { w: 'ÁNGEL', t: 'Tranqui, Merche. Yo tengo contactos.' },
        { w: 'PACO', t: 'Tienes un cuñado que te debe una bujía, Ángel. No es lo mismo.' },
        { w: 'TONI', t: 'Dejaos de rollos. Vargas presta pasta y no pregunta de dónde sale el sudor. Pero luego cobra.', s: 'puerta' },
        { w: 'NARRADOR', t: 'Vargas tiene un bar, un Mercedes de segunda mano y una libreta donde apunta a media Barcelona.' },
        { w: 'MERCHE', t: 'Pues a ver qué quiere. Pero lo hacemos rápido y sin heridos. Que luego salgo en la tele y mi madre se me muere.' }
      ]
    },
    s1: {
      cap: ['CAPÍTULO 2', 'DEDOS LARGOS'], fecha: 'BARCELONA · 24 DE OCTUBRE DE 1984', lugar: 'Bar El Chato · El Centro', amb: 'radio',
      lineas: [
        { w: 'VARGAS', t: 'Un Renault 5 sin un rasguño. Eso sí que es talento, chavales. Y rapidez.', s: 'puerta' },
        { w: 'TONI', t: 'Sin un rasguño, dice. A mí me ha rayado el retrovisor una farola, pero la farola tenía la culpa.' },
        { w: 'VARGAS', t: 'Ahora hay una farmacia de guardia en el Centro. Un mancebo tiene un alijo que no debería tener.' },
        { w: 'MERCHE', t: '¿Y eso es lo que paga el plazo?' },
        { w: 'VARGAS', t: 'Eso es lo que empieza a pagarlo. El mancebo es de los que lloran antes de que le toques. Os lo ponen fácil.' },
        { w: 'NARRADOR', t: 'Lo malo de que te lo pongan fácil es que casi siempre es mentira.', s: 'cinta' }
      ]
    },
    s2: {
      cap: ['CAPÍTULO 3', 'AL SUELO, COPÓN'], fecha: 'BARCELONA · 25 DE OCTUBRE DE 1984', lugar: 'Bar El Chato · de noche', amb: 'sirena',
      lineas: [
        { w: 'NARRADOR', t: 'La farmacia fue bien. Demasiado bien. Vargas los esperaba con el cartel de abierto y la cara de quien ya ha repartido la herencia.' },
        { w: 'VARGAS', t: 'Chavales… Los Zetas me han hecho una oferta. Y yo soy un hombre de negocios.', s: 'bajo' },
        { w: 'TONI', t: '¿Los Zetas? ¿Esos que se apuntan a todo cuando hay pasta?' },
        { w: 'ÁNGEL', t: 'Corre, que esto huele a encerrona.', s: 'frenazo' },
        { w: 'RADIO', t: 'Atención a todas las patrullas: disturbios en el Centro, posible persecución por el Raval.', s: 'radio' },
        { w: 'PACO', t: 'Nos ha vendido. Y yo que le había traído un detalle de Navidad.' },
        { w: 'MERCHE', t: 'Al piso franco. Y que nadie se pare a mirar atrás, que luego nos da el aire.', s: 'sirena' }
      ]
    },
    s3: {
      cap: ['CAPÍTULO 4', 'AGENDA DE CONTACTOS'], fecha: 'BARCELONA · 26 DE OCTUBRE DE 1984', lugar: 'Piso franco · El Besòs', amb: 'radio',
      lineas: [
        { w: 'PACO', t: 'Tranquilos. Tengo una agenda con teléfonos que ni la Telefónica conoce.', s: 'telefono' },
        { w: 'NARRADOR', t: 'En el piso franco hay cuatro colchones, una cafetera Fagor y la sensación general de que alguien ha perdido el control.' },
        { w: 'TONI', t: 'Vargas pagaba por esto. Ahora toca ir a por lo suyo antes de que nos tire a los Zetas encima otra vez.' },
        { w: 'PACO', t: 'Hay un banco. Una sucursal pequeña, de las que guardan lo que no figura. Mi contacto dice que el vigilante duerme.' },
        { w: 'ÁNGEL', t: 'Esos se despiertan en cuanto te ven.' },
        {
          w: 'NARRADOR', t: 'Antes del golpe, hay que decidir qué hacer con lo que ya han ganado.', opcion: {
            id: 'reparto', titulo: 'EL ALIJO DE LA FARMACIA',
            a: { t: '🏠 Pagar un plazo de la pensión (−300 PTA)', flag: 'pension', fx: () => { const P = Game.player; P.pelas = Math.max(0, P.pelas - 300); if (typeof Fama !== 'undefined') Fama.add(2, 'pagas por la pensión'); } },
            b: { t: '🤝 Repartir con la banda y los del barrio (+150 PTA)', flag: 'banda', fx: () => { Game.player.pelas += 150; if (typeof Fama !== 'undefined') Fama.add(3, 'repartes con el barrio'); } }
          }
        },
        { w: 'MERCHE', t: 'Pues está dicho. Pero el banco lo hacemos sin tiros. Si hay tiros, me bajo del coche.', s: 'monedas' }
      ]
    },
    s4: {
      cap: ['CAPÍTULO 5', 'EL ÚLTIMO GOLPE'], fecha: 'BARCELONA · 21 DE DICIEMBRE DE 1984', lugar: 'Bellvitge · de madrugada', amb: 'sirena',
      lineas: [
        { w: 'NARRADOR', t: 'Dos meses después, la pensión sigue en pie. Merche no sabe cómo. Ángel, tampoco. Toni lo sabe y no lo cuenta.' },
        { w: 'RADIO', t: 'Los Zetas han reforzado su presencia en Bellvitge. Fuentes policiales hablan de "movimientos extraños".', s: 'radio' },
        { w: 'PACO', t: 'Movimientos extraños. Eso soy yo en los bares.' },
        { w: 'TONI', t: 'Esto es el último. Vargas, los Zetas, la libreta… Tres esquinas, una noche. Y luego nos olvidamos de Barcelona.' },
        { w: 'ÁNGEL', t: 'Nadie se olvida de Barcelona. Barcelona se olvida de ti.' },
        { w: 'MERCHE', t: 'Vamos a por lo nuestro.', s: 'motor' }
      ]
    },
    fin_rey: {
      cap: ['EPÍLOGO', 'EL BARRIO ES TUYO'], fecha: 'BARCELONA · 23 DE DICIEMBRE DE 1984', lugar: 'Bar El Chato', amb: 'radio',
      lineas: [
        { w: 'NARRADOR', t: 'Vargas se fue con un maletín menos y una úlcera más. El bar ahora tiene otro nombre en la puerta.' },
        { w: 'TELE', t: 'Un nuevo orden en el hampa barcelonesa, dicen en la tele. A los vecinos les da lo mismo mientras funcione el ascensor.', s: 'radio' },
        { w: 'TONI', t: 'Hemos ganado.' },
        { w: 'ÁNGEL', t: 'Hemos heredado un problema nuevo, que es distinto.' },
        { w: 'MERCHE', t: 'La pensión no se cierra. Eso me basta.', flag: 'pension', t2: 'Mi madre dice que hay que volver a pintar la fachada. Qué sabrá ella.' },
        { w: 'NARRADOR', t: 'Siguen siendo cuatro. Pero ahora, con más enemigos y menos goteras.' }
      ]
    },
    fin_costa: {
      cap: ['EPÍLOGO', 'LA COSTA, LEJOS'], fecha: 'BARCELONA · 23 DE DICIEMBRE DE 1984', lugar: 'Autopista · camino a Tarragona', amb: 'radio',
      lineas: [
        { w: 'NARRADOR', t: 'Un coche, cuatro maletas y una canción mala en la radio. Barcelona se hace pequeña por el retrovisor.' },
        { w: 'RADIO', t: 'Y para los que viajan esta noche: precaución en la autopista, niebla en el Garraf.', s: 'radio' },
        { w: 'PACO', t: 'Qué bonito el mar. Con lo que cuesta, vamos a necesitar otro golpe.' },
        { w: 'TONI', t: 'Primero una paella.' },
        { w: 'MERCHE', t: 'Llamaré a mi madre desde la primera cabina. Y le diré que no se acerque al sofá de mi tía.', flag: 'pension', t2: 'Llamaré a mi madre desde la primera cabina. Y le diré que ya hay dinero para el plazo.' },
        { w: 'NARRADOR', t: 'Siguen siendo antihéroes. Pero con vistas.' }
      ]
    }
  };

  // ----- reproductor -----
  const Escena = {
    active: false, el: null, cur: null, i: 0, tmr: 0, txt: '', pos: 0, wait: false, cb: null, amb: 0, locked: false,
    build() {
      if (this.el) return;
      const s = document.createElement('style');
      s.textContent = `#escena{position:fixed;inset:0;z-index:9500;background:#05060a;color:#e7e5e4;display:none;flex-direction:column;justify-content:space-between;font-family:'Share Tech Mono',monospace;user-select:none;-webkit-user-select:none;touch-action:manipulation}
#escena .esc-bg{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 38%,#2a1d12 0%,#0c0a0b 62%,#030304 100%);animation:escFlick 3.2s infinite}
#escena .esc-bg:after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.03) 0 1px,transparent 1px 3px);pointer-events:none}
@keyframes escFlick{0%,100%{opacity:1}47%{opacity:.93}50%{opacity:1}52%{opacity:.9}}
#escena .esc-bar{height:12vh;background:#000;position:relative;z-index:2;flex:0 0 auto}
#escena .esc-top{position:absolute;left:14px;right:14px;top:10px;display:flex;justify-content:space-between;gap:10px;z-index:3;font-size:12px;letter-spacing:2px;color:#fbbf24;text-shadow:0 0 6px #b45309}
#escena .esc-skip{pointer-events:auto;background:#1c1917;border:1px solid #78716c;color:#d6d3d1;font:inherit;font-size:11px;padding:4px 10px;border-radius:3px;cursor:pointer;letter-spacing:1px}
#escena .esc-mid{position:relative;z-index:2;flex:1 1 auto;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;padding:0 clamp(14px,6vw,80px) 2vh}
#escena .esc-lugar{color:#a8a29e;font-size:11px;letter-spacing:3px;margin-bottom:10px;text-align:center}
#escena .esc-who{font-weight:700;font-size:clamp(13px,2.4vh,17px);letter-spacing:2px;margin-bottom:6px;min-height:1.2em;text-shadow:0 0 8px currentColor}
#escena .esc-txt{font-size:clamp(15px,3.1vh,22px);line-height:1.5;text-align:left;min-height:4.5em;max-width:760px;width:100%;color:#f5f5f4;text-shadow:0 0 5px rgba(251,191,36,.35)}
#escena .esc-hint{margin-top:8px;font-size:11px;color:#78716c;letter-spacing:2px;animation:escBlink 1s infinite;text-align:center;width:100%;max-width:760px}
@keyframes escBlink{50%{opacity:.2}}
#escena .esc-cap{position:absolute;inset:0;z-index:4;display:none;flex-direction:column;align-items:center;justify-content:center;background:#000;text-align:center}
#escena .esc-cap .c1{color:#d97706;letter-spacing:6px;font-size:clamp(12px,2.4vh,16px);margin-bottom:10px}
#escena .esc-cap .c2{color:#ffb703;font-weight:700;font-size:clamp(24px,7vh,54px);letter-spacing:3px;text-shadow:0 0 22px rgba(255,183,3,.5);padding:0 16px}
#escena .esc-cap .c3{color:#a8a29e;letter-spacing:3px;font-size:clamp(10px,2vh,13px);margin-top:16px}
#escena .esc-opt{display:none;flex-direction:column;gap:8px;width:100%;max-width:760px;margin-top:10px}
#escena .esc-opt .t{color:#fde047;letter-spacing:2px;font-size:12px}
#escena .esc-opt button{font:inherit;font-size:clamp(13px,2.6vh,17px);text-align:left;padding:9px 12px;background:#1c1917;border:2px solid #78716c;color:#f5f5f4;border-radius:4px;cursor:pointer}
#escena .esc-opt button:hover,#escena .esc-opt button:active{border-color:#ffb703;background:#2a2118}`;
      document.head.appendChild(s);
      const e = document.createElement('div'); e.id = 'escena';
      e.innerHTML = `<div class="esc-bg"></div><div class="esc-bar"></div><div class="esc-top"><span class="esc-fecha"></span><button class="esc-skip">SALTAR ▸▸</button></div>
<div class="esc-mid"><div class="esc-lugar"></div><div class="esc-who"></div><div class="esc-txt"></div><div class="esc-opt"></div><div class="esc-hint">▼ TOCA PARA SEGUIR</div></div><div class="esc-bar"></div>
<div class="esc-cap"><div class="c1"></div><div class="c2"></div><div class="c3"></div></div>`;
      document.body.appendChild(e); this.el = e;
      const q = (c) => e.querySelector(c);
      this.q = { fecha: q('.esc-fecha'), lugar: q('.esc-lugar'), who: q('.esc-who'), txt: q('.esc-txt'), hint: q('.esc-hint'), cap: q('.esc-cap'), opt: q('.esc-opt'), skip: q('.esc-skip') };
      e.addEventListener('pointerdown', (ev) => { if (ev.target.closest('.esc-skip') || ev.target.closest('.esc-opt')) return; ev.preventDefault(); this.next(); });
      this.q.skip.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); this.end(); });
      addEventListener('keydown', (ev) => { if (!this.active) return; if (ev.code === 'Space' || ev.code === 'Enter') { ev.preventDefault(); ev.stopPropagation(); this.next(); } else if (ev.code === 'Escape') { ev.preventDefault(); ev.stopPropagation(); this.end(); } }, true);
    },
    play(id, cb) {
      const sc = ESCENAS[id]; if (!sc) { cb && cb(); return; }
      this.build(); this.cur = sc; this.id = id; this.i = -1; this.cb = cb || null; this.active = true; this.wait = false;
      this.el.style.display = 'flex'; this.q.fecha.textContent = sc.fecha; this.q.lugar.textContent = sc.lugar; this.q.who.textContent = ''; this.q.txt.textContent = ''; this.q.opt.style.display = 'none';
      try { Snd.play('bajo'); if (sc.amb) { Snd.play(sc.amb === 'sirena' ? 'estatica' : 'estatica'); } } catch (e) {}
      const c = this.q.cap; c.querySelector('.c1').textContent = sc.cap[0]; c.querySelector('.c2').textContent = sc.cap[1]; c.querySelector('.c3').textContent = sc.fecha; c.style.display = 'flex'; c.style.opacity = 1;
      this.capT = setTimeout(() => { c.style.transition = 'opacity .6s'; c.style.opacity = 0; setTimeout(() => { c.style.display = 'none'; c.style.transition = ''; }, 620); this.next(); }, 2300);
    },
    type(text) { clearInterval(this.tmr); this.txt = text; this.pos = 0; this.q.txt.textContent = ''; this.q.hint.style.visibility = 'hidden'; this.typing = true;
      this.tmr = setInterval(() => { this.pos += 1; this.q.txt.textContent = this.txt.slice(0, this.pos); if (this.pos % 2 === 0 && this.txt[this.pos - 1] !== ' ') Snd.play('tecla'); if (this.pos >= this.txt.length) this.doneLine(); }, 28); },
    doneLine() { clearInterval(this.tmr); this.typing = false; this.q.txt.textContent = this.txt; Snd.play('campana'); const l = this.cur.lineas[this.i]; if (l && l.opcion) this.showOpt(l.opcion); else this.q.hint.style.visibility = 'visible'; },
    showOpt(o) {
      const box = this.q.opt; box.innerHTML = `<div class="t">${o.titulo}</div>`; box.style.display = 'flex'; this.q.hint.style.visibility = 'hidden'; this.wait = true;
      [o.a, o.b].forEach(ch => { const b = document.createElement('button'); b.textContent = ch.t; b.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); ev.preventDefault();
        try { ch.fx && ch.fx(); } catch (e) {} Historia.flags[ch.flag] = 1; Historia.flags[o.id] = ch.flag; box.style.display = 'none'; this.wait = false; Snd.play('monedas'); this.next(); }); box.appendChild(b); });
    },
    next() {
      if (!this.active || this.wait) return;
      if (this.q.cap.style.display === 'flex') return;                 // tarjeta de capítulo en curso
      if (this.typing) { this.pos = this.txt.length; this.doneLine(); return; }
      this.i++;
      const sc = this.cur; if (this.i >= sc.lineas.length) { this.end(); return; }
      const l = sc.lineas[this.i]; let t = l.t; if (l.flag && Historia.flags[l.flag] && l.t2) t = l.t2;
      this.q.who.textContent = l.w; this.q.who.style.color = COL[l.w] || '#e7e5e4'; if (l.s) Snd.play(l.s);
      this.type(t);
    },
    end() { if (!this.active) return; clearInterval(this.tmr); clearTimeout(this.capT); this.active = false; this.typing = false; this.wait = false; this.q.cap.style.display = 'none'; this.el.style.display = 'none'; Snd.play('cinta'); const cb = this.cb; this.cb = null; Historia.vistas[this.id] = 1; try { cb && cb(); } catch (e) {} }
  };

  // ----- historia: engancha las escenas a la campaña y a los finales -----
  const Historia = {
    vistas: {}, flags: {}, step: null, init: false,
    save() { return { v: Object.keys(this.vistas), f: this.flags }; },
    load(d) { this.vistas = {}; (d.v || []).forEach(k => { this.vistas[k] = 1; }); this.flags = d.f || {}; this.init = true; this.step = typeof Game !== 'undefined' ? Game.campaignStep : 0; },
    reset() { this.vistas = {}; this.flags = {}; this.step = null; this.init = false; },
    tick() {
      if (typeof Game === 'undefined' || !Game.player || Escena.active) return;
      const ts = document.getElementById('titleScreen'); if (ts && ts.style.display !== 'none') return;
      if ((typeof Interior !== 'undefined' && Interior.on) || (typeof MG !== 'undefined' && MG.active)) return;
      if (!this.init) {                                                   // primer tick de la partida
        this.init = true; this.step = Game.campaignStep;
        for (let s = 1; s <= this.step && s <= 4; s++) this.vistas['s' + s] = 1;                       // partidas guardadas: no repetir lo ya jugado
        if (this.step > 0) this.vistas.prologo = 1;
        if (typeof Saga !== 'undefined' && Saga.ending) this.vistas['fin_' + Saga.ending] = 1;
      }
      if (!this.vistas.prologo && Game.campaignStep === 0) { this.vistas.prologo = 1; Escena.play('prologo'); return; }
      for (let s = 1; s <= 4; s++) if (Game.campaignStep >= s && !this.vistas['s' + s]) { this.vistas['s' + s] = 1; Escena.play('s' + s); return; }
      if (typeof Saga !== 'undefined' && Saga.ending && ESCENAS['fin_' + Saga.ending] && !this.vistas['fin_' + Saga.ending]) { this.vistas['fin_' + Saga.ending] = 1; Escena.play('fin_' + Saga.ending); }
    }
  };
  window.Escena = Escena; window.Historia = Historia;

  // la lógica del juego se detiene mientras suena una escena
  w(Game, 'update', function (o, dt) { if (Escena.active) return; return o.call(this, dt); });
  w(Game, 'saveExtra', function (o) { const r = o.call(this) || {}; r.historia = Historia.save(); return r; });
  w(Game, 'loadExtra', function (o, e) { o.call(this, e); if (e && e.historia) Historia.load(e.historia); });
  setInterval(() => { try { Historia.tick(); } catch (e) {} }, 400);
})();
