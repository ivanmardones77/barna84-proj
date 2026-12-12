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
    // cada personaje teclea con su propio tono: se reconoce quién habla aunque no mires
    voz(w) { const b = ({ MERCHE: 1.4, 'ÁNGEL': 1.0, TONI: 0.78, PACO: 1.18, VARGAS: 0.58, NARRADOR: 0.9 })[w]; if (w === 'RADIO' || w === 'TELE') { this.noise(0.03, 1200, 3000, 0.02); return; } const f = 900 * (b || 1); this.tone(f + Math.random() * 120, f * 0.65, 0.035, w === 'NARRADOR' ? 'sine' : 'square', w === 'NARRADOR' ? 0.03 : 0.022); },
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
  // punto de interés horizontal (%) de cada ilustración: en móvil vertical la imagen se recorta y así enfoca a los personajes clave
  const ALIAS = { zetas_in: 's2', zetas_fin: 's3', golpe_in: 's3', golpe_fin: 's4', chato_in: 's1' };   // las escenas especiales reutilizan ilustraciones
  const FOCO = { prologo: 48, s1: 62, s2: 20, s3: 55, s4: 46, fin_rey: 55, fin_costa: 45 };
  const ESCENAS = {
    prologo: {
      cap: ['CAPÍTULO 1', 'SE ACABÓ EL PLAZO'], fecha: 'BARCELONA · 23 DE OCTUBRE DE 1984', lugar: 'Pensión Las Tres Gracias · Poble Sec', amb: 'radio',
      lineas: [
        { w: 'RADIO', t: '…y el Barça sigue buscando su sitio sin Maradona. Dicen que Venables trae un plan. Dicen muchas cosas en este país, oiga.', s: 'radio' },
        { w: 'NARRADOR', t: 'La pensión de la madre de Merche tiene doce habitaciones, tres goteras, un loro que dice tacos y una carta del banco pegada con un imán a la nevera.' },
        { w: 'MERCHE', t: 'Fi de mes y fi de tot, nens. Si no pagamos el plazo, mi madre acaba en el sofá de mi tía de Badalona. Y mi tía huele a coliflor.' },
        { w: 'ÁNGEL', t: 'Tranqui, Merche, que yo tengo contactos. Un primo en el taller de la Seat y otro en el talego, pero tengo.' },
        { w: 'PACO', t: 'Tu primo el de la Seat te debe una bujía, Ángel. No te flipes, que no es lo mismo que un contacto.' },
        { w: 'TONI', t: 'Dejaos de rollos, tronco. Vargas presta pasta y no pregunta de dónde sale el sudor. Luego, eso sí, cobra con intereses.', s: 'puerta' },
        { w: 'NARRADOR', t: 'Vargas tiene un bar en el Centro, un Mercedes de segunda mano y una libreta donde apunta a media Barcelona. La otra mitad le debe favores.' },
        { w: 'MERCHE', t: 'Pues a ver qué quiere. Pero rápido y sin heridos. Que luego salimos en el Telediario como en Deprisa, deprisa y mi madre se me muere del disgusto.' }
      ]
    },
    s1: {
      cap: ['CAPÍTULO 2', 'DEDOS LARGOS'], fecha: 'BARCELONA · 24 DE OCTUBRE DE 1984', lugar: 'Bar El Chato · El Centro', amb: 'radio',
      lineas: [
        { w: 'VARGAS', t: 'Un Renault 5 sin un rasguño. Eso es talento, chavales. Y encima rápido, que la pasma ni se ha enterado.', s: 'puerta' },
        { w: 'TONI', t: 'Sin un rasguño, dice. A mí me ha rayado el retrovisor una farola, pero la farola tenía la culpa, que estaba en medio.' },
        { w: 'VARGAS', t: 'Ahora hay una farmacia de guardia en el Centro. Un mancebo tiene un alijo que no debería tener. Un chorizo con bata blanca.' },
        { w: 'MERCHE', t: 'Ostres, ¿y eso paga el plazo?' },
        { w: 'VARGAS', t: 'Eso empieza a pagarlo, criatura. El mancebo es de los que lloran antes de que le toquen. Os lo pone fácil, ya veréis.' },
        { w: 'PACO', t: 'Cuando un tío te lo pone fácil es que te la está colando. Eso lo sabe hasta el loro de la pensión.' },
        { w: 'NARRADOR', t: 'Lo malo de que te lo pongan fácil es que casi siempre es mentira. Y en el 84, en Barcelona, casi todo lo fácil lo era.', s: 'cinta' }
      ]
    },
    s2: {
      cap: ['CAPÍTULO 3', 'AL SUELO, COPÓN'], fecha: 'BARCELONA · 25 DE OCTUBRE DE 1984', lugar: 'Bar El Chato · de noche', amb: 'sirena',
      lineas: [
        { w: 'NARRADOR', t: 'La farmacia salió bien. Demasiado bien. Vargas los esperaba con el cartel de "cerrado" y la cara de quien ya ha repartido la herencia.' },
        { w: 'VARGAS', t: 'Chavales… los Zetas me han hecho una oferta. Y yo soy un hombre de negocios, ¿entendéis? Nada personal.', s: 'bajo' },
        { w: 'TONI', t: '¿Los Zetas? ¿Esos que se apuntan a todo cuando huele a pasta? Vas a acabar en el maletero de un Seat 124, Vargas.' },
        { w: 'ÁNGEL', t: 'Corre, tío, que esto huele a encerrona. ¡Al coche, al coche!', s: 'frenazo' },
        { w: 'RADIO', t: 'Atención a todas las unidades: altercado en el Centro, posible persecución por el Raval. Que alguien me explique qué pasa hoy en esta ciutat.', s: 'radio' },
        { w: 'PACO', t: 'Nos ha vendido. Y yo que le había comprado un detalle para Navidad.' },
        { w: 'MERCHE', t: 'Al piso franco, va. Y que nadie mire atrás, collons, que luego nos da el aire.', s: 'sirena' }
      ]
    },
    s3: {
      cap: ['CAPÍTULO 4', 'AGENDA DE CONTACTOS'], fecha: 'BARCELONA · 26 DE OCTUBRE DE 1984', lugar: 'Piso franco · El Besòs', amb: 'radio',
      lineas: [
        { w: 'PACO', t: 'Calma, calma. Tengo una agenda con teléfonos que ni la Telefónica conoce. Para todo hay un primo, un cuñado o un cabo retirado.', s: 'telefono' },
        { w: 'NARRADOR', t: 'En el piso franco hay cuatro colchones, una cafetera, un radiocasete con la cinta de los Chunguitos atascada y la sensación general de que alguien ha perdido el control.' },
        { w: 'TONI', t: 'Vargas nos vendió. Pues ahora le vamos a quitar lo suyo antes de que se lo lleven los Zetas. Ojo por ojo, tronco, como en las pelis.' },
        { w: 'PACO', t: 'Hay un banco. Una sucursal pequeña de las que guardan lo que no figura. Mi contacto dice que el vigilante duerme la siesta con el transistor puesto.' },
        { w: 'ÁNGEL', t: 'Ya, y justo se despierta cuando entras tú. Que los de la siesta tienen el sueño ligero, tío.' },
        {
          w: 'NARRADOR', t: 'Antes del golpe, hay que decidir qué hacer con lo que ya han ganado. La pasta quema en los bolsillos.', opcion: {
            id: 'reparto', titulo: 'EL ALIJO DE LA FARMACIA',
            a: { t: '🏠 Pagar un plazo de la pensión (−300 PTA)', flag: 'pension', fx: () => { const P = Game.player; P.pelas = Math.max(0, P.pelas - 300); if (typeof Fama !== 'undefined') Fama.add(2, 'pagas por la pensión'); } },
            b: { t: '🤝 Repartir con la banda y los del barrio (+150 PTA)', flag: 'banda', fx: () => { Game.player.pelas += 150; if (typeof Fama !== 'undefined') Fama.add(3, 'repartes con el barrio'); } }
          }
        },
        { w: 'MERCHE', t: 'Pues está dicho. Pero el banco lo hacemos sin tiros, ¿eh? Si hay tiros me bajo del coche y me voy andando a la Barceloneta.', s: 'monedas' }
      ]
    },
    s4: {
      cap: ['CAPÍTULO 5', 'EL ÚLTIMO GOLPE'], fecha: 'BARCELONA · 21 DE DICIEMBRE DE 1984', lugar: 'Bellvitge · de madrugada', amb: 'sirena',
      lineas: [
        { w: 'NARRADOR', t: 'Dos meses después, la pensión sigue en pie. Merche no sabe cómo. Ángel, tampoco. Toni lo sabe y no lo cuenta.' },
        { w: 'RADIO', t: 'Los Zetas han reforzado su presencia en Bellvitge. Fuentes policiales hablan de "movimientos extraños". Vaya, qué novedad.', s: 'radio' },
        { w: 'PACO', t: 'Movimientos extraños. Eso soy yo en los bares, no te jode.' },
        { w: 'TONI', t: 'Esto es lo último, tronco. Vargas, los Zetas, la libreta… Tres esquinas, una noche. Y luego nos largamos de este barrio de mierda.' },
        { w: 'ÁNGEL', t: 'Nadie se larga de Barcelona. Barcelona te echa o te entierra, pero no te deja irte.' },
        { w: 'MERCHE', t: 'Calla, que me emociono. Va, a por lo nuestro. Collons, que ens ho mereixem.', s: 'motor' }
      ]
    },
    zetas_in: {
      cap: ['MISIÓN ESPECIAL', 'EL PISO DE LOS ZETAS'], fecha: 'BARCELONA · LA MINA · DE NOCHE', lugar: 'Finca La Mina · portal', amb: 'radio',
      lineas: [
        { w: 'TONI', t: 'Ese es el portal. Cuarto piso. Los Zetas guardan ahí lo que les pagó Vargas por vendernos. Y yo tengo un recibo pendiente.' },
        { w: 'MERCHE', t: 'Si subimos todos montamos un pollo. Sube uno solo, calladito, y que los demás vigilen la calle.' },
        { w: 'PACO', t: 'En esa escalera hay un obrero con las manos como palas y otro que tira litronas. No me lo digas, lo sé por la agenda.', s: 'telefono' },
        { w: 'NARRADOR', t: 'La Finca La Mina no tiene ascensor, tiene dueños. Y los dueños de esta noche no han invitado a nadie.' },
        { w: 'ÁNGEL', t: 'Puño, patada y a por el jefe. Si te agarran, no tires de la manga: machaca botones y échalos fuera.', s: 'puerta' }
      ]
    },
    zetas_fin: {
      cap: ['MISIÓN ESPECIAL', 'EL SOBRE DEL TENIENTE'], fecha: 'BARCELONA · LA MINA · DE MADRUGADA', lugar: 'Finca La Mina · cuarto piso', amb: 'sirena',
      lineas: [
        { w: 'NARRADOR', t: 'Debajo del colchón del Teniente, entre una navaja y un calendario de la Pirelli, había un sobre con el membrete de la Jefatura.' },
        { w: 'PACO', t: 'La letra es de Vargas. Esto es el pago, con fecha y todo. Quien lo lea sabe quién os vendió y a cuánto.', s: 'monedas' },
        { w: 'TONI', t: 'Pues ya está. Con esto le abrimos la libreta a Vargas delante de media Barcelona.' },
        {
          w: 'MERCHE', t: 'Ay, madre. Pero antes decidid qué hacemos con el sobre. Que no es un cromo.', opcion: {
            id: 'sobre', titulo: 'EL SOBRE DE VARGAS',
            a: { t: '🔥 Quemarlo: no queremos enemigos más grandes (+3 fama)', flag: 'sobre_quemado', fx: () => { if (typeof Fama !== 'undefined') Fama.add(3, 'quemas el sobre'); } },
            b: { t: '📨 Guardarlo para chantajear a Vargas (+300 PTA)', flag: 'sobre_guardado', fx: () => { Game.player.pelas += 300; try { Game.updateHud(); } catch (e) { } } }
          }
        },
        { w: 'ÁNGEL', t: 'Sea lo que sea, que sea ya. Que se oyen sirenas.', s: 'sirena' }
      ]
    },
    golpe_in: {
      cap: ['MISIÓN ESPECIAL', 'EL GOLPE EXPRÉS'], fecha: 'BARCELONA · EL CENTRO · LA HORA DEL BOCADILLO', lugar: 'Caja de Ahorros · puerta lateral', amb: 'radio',
      lineas: [
        { w: 'PACO', t: 'El vigilante se va a por el bocadillo a las doce y cuarto. Tarda siete minutos. Los he cronometrado con el reloj de la farmacia.' },
        { w: 'MERCHE', t: 'Siete minutos para abrir la caja pequeña y salir con el coche. Cinco, mejor, que luego se me quema el arroz.' },
        { w: 'TONI', t: 'Yo conduzco. Tú, la aguja: cuando pase por lo verde, tocas. Ni antes ni después, tronco.', s: 'motor' },
        { w: 'NARRADOR', t: 'Entrar es lo fácil. Lo caro es salir: Barcelona entera tiene prisa, y casi toda la policía también.' },
        { w: 'ÁNGEL', t: 'Nitro para escapar, chinchetas para los que vienen detrás. Y a por el piso franco, que allí nos esperan.', s: 'frenazo' }
      ]
    },
    golpe_fin: {
      cap: ['MISIÓN ESPECIAL', 'EN EL PISO FRANCO'], fecha: 'BARCELONA · EL BESÒS · MEDIODÍA', lugar: 'Piso franco · El Besòs', amb: 'radio',
      lineas: [
        { w: 'RADIO', t: 'Atraco en una sucursal del Centro. Los autores han huido en un coche sin identificar. Hay quien dice que iban cantando.', s: 'radio' },
        { w: 'MERCHE', t: 'Yo no cantaba. Iba rezando, que no es lo mismo.' },
        { w: 'TONI', t: 'Rezar y acelerar, sí. Eso funciona más que la Seguridad Social.' },
        { w: 'PACO', t: 'Lo de hoy ya tiene nombre en la agenda: «el golpe exprés». Quien lo pida, que traiga su propio coche.', s: 'telefono' },
        { w: 'NARRADOR', t: 'Un atraco bien hecho dura lo que un bocadillo. Lo difícil es que nadie lo cuente a la hora del café.' }
      ]
    },
    chato_in: {
      cap: ['MISIÓN ESPECIAL', 'EL CHATO A TOPE'], fecha: 'BARCELONA · EL CENTRO · NOCHE DE SÁBADO', lugar: 'Bar El Chato · barra', amb: 'radio',
      lineas: [
        { w: 'VARGAS', t: 'Mira por dónde. El bar lleno y sin camarero. Tú, que tienes manos: cañas, rápido, y no me mires así.', s: 'puerta' },
        { w: 'ÁNGEL', t: 'Hoy pago yo la primera ronda… de empujones, si tardas.' },
        { w: 'NARRADOR', t: 'En el 84, un bar a tope se sirve a cañazos: el que llega, pide; el que pide, no espera; y el que espera, se acaba yendo.' },
        { w: 'MERCHE', t: 'Pon la caña, tira la espuma y no dejes que se acerquen a la barra. Y las propinas, para la pensión.' }
      ]
    },
    fin_rey: {
      cap: ['EPÍLOGO', 'EL BARRIO ES TUYO'], fecha: 'BARCELONA · 23 DE DICIEMBRE DE 1984', lugar: 'Bar El Chato', amb: 'radio',
      lineas: [
        { w: 'NARRADOR', t: 'Vargas se fue con un maletín menos y una úlcera más. El bar ahora tiene otro nombre en la puerta y la misma barra pegajosa.' },
        { w: 'TELE', t: 'Un nuevo orden en el hampa barcelonesa, dicen en TV3. A los vecinos les da lo mismo, siempre que funcione el ascensor y no suba la luz.', s: 'radio' },
        { w: 'TONI', t: 'Hemos ganado, tronco. Esta ciudad es nuestra.' },
        { w: 'ÁNGEL', t: 'Hemos heredado un marrón nuevo, que es distinto. Pero con mejor coche.' },
        { w: 'MERCHE', t: 'La pensión no se cierra. Eso me basta.', flag: 'pension', t2: 'Mi madre dice que hay que pintar la fachada y comprar un loro nuevo. Qué sabrá ella de ser jefa de nada.' },
        { w: 'NARRADOR', t: 'Siguen siendo cuatro. Pero ahora con más enemigos, más pasta y las mismas goteras.' }
      ]
    },
    fin_costa: {
      cap: ['EPÍLOGO', 'LA COSTA, LEJOS'], fecha: 'BARCELONA · 23 DE DICIEMBRE DE 1984', lugar: 'Autopista · camino a Tarragona', amb: 'radio',
      lineas: [
        { w: 'NARRADOR', t: 'Un Seat con cuatro maletas, una cinta de Los Chichos a todo volumen y Barcelona haciéndose pequeña por el retrovisor.' },
        { w: 'RADIO', t: 'Y para los que viajan esta noche: precaución en la autopista, niebla en el Garraf. Y si pueden, no corran. Que luego pasa lo que pasa.', s: 'radio' },
        { w: 'PACO', t: 'Qué bonito el mar. Con lo que cuesta, vamos a necesitar otro golpe, ya lo veréis.' },
        { w: 'TONI', t: 'Primero una paella, chaval. Luego ya vemos.' },
        { w: 'MERCHE', t: 'Llamaré a mi madre desde la primera cabina. Y le diré que no se acerque al sofá de mi tía.', flag: 'pension', t2: 'Llamaré a mi madre desde la primera cabina. Y le diré que hay dinero para el plazo y que dé de comer al loro.' },
        { w: 'NARRADOR', t: 'Siguen siendo antihéroes. Pero ahora con vistas al Mediterráneo y un Cacaolat caliente.' }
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
#escena .esc-img{position:absolute;inset:0;background-size:cover;background-position:center;opacity:0;transition:opacity 1.2s;animation:escZoom 40s linear infinite alternate}
#escena .esc-shade{position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,.30),rgba(0,0,0,.15) 30%,rgba(0,0,0,.62) 58%,rgba(0,0,0,.88) 100%);z-index:1;pointer-events:none}
@keyframes escZoom{from{transform:scale(1)}to{transform:scale(1.09) translate(-1%,-1%)}}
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
#escena .esc-opt button:hover,#escena .esc-opt button:active{border-color:#ffb703;background:#2a2118}
#escena .esc-who,#escena .esc-lugar{width:100%;max-width:760px}#escena .esc-who{text-align:left}
#escena .esc-por{width:100%;max-width:760px;display:none;margin-bottom:6px;pointer-events:none}
#escena .esc-por img,#escena .esc-por canvas,#escena .esc-por span{display:none;width:76px;height:76px;border:2px solid var(--pc,#fbbf24);border-radius:6px;background:#0c0a0b;box-shadow:0 0 14px rgba(0,0,0,.7);object-fit:cover;object-position:top;box-sizing:border-box}
#escena .esc-por span{align-items:center;justify-content:center;font-size:38px}
@media (max-height:480px){#escena .esc-por img,#escena .esc-por canvas,#escena .esc-por span{width:54px;height:54px}#escena .esc-por span{font-size:28px}}
#escena .esc-luz{position:absolute;inset:0;z-index:1;pointer-events:none;display:none;mix-blend-mode:screen;animation:escLuz 1.1s infinite}
@keyframes escLuz{0%,100%{background:radial-gradient(ellipse at 0% 20%,rgba(239,68,68,.30),transparent 60%)}50%{background:radial-gradient(ellipse at 100% 20%,rgba(59,130,246,.30),transparent 60%)}}
#escena .esc-flash{position:absolute;inset:0;z-index:5;background:#fff;opacity:0;pointer-events:none;transition:opacity .28s}
#escena.esc-shk .esc-img,#escena.esc-shk .esc-mid{animation:escShk .38s}
@keyframes escShk{0%,100%{transform:translate(0,0)}20%{transform:translate(-7px,3px)}40%{transform:translate(6px,-4px)}60%{transform:translate(-4px,2px)}80%{transform:translate(3px,-1px)}}`;
      document.head.appendChild(s);
      const e = document.createElement('div'); e.id = 'escena';
      e.innerHTML = `<div class="esc-bg"><div class="esc-img"></div></div><div class="esc-shade"></div><div class="esc-bar"></div><div class="esc-top"><span class="esc-fecha"></span><button class="esc-skip">SALTAR ▸▸</button></div>
<div class="esc-mid"><div class="esc-lugar"></div><div class="esc-who"></div><div class="esc-txt"></div><div class="esc-opt"></div><div class="esc-hint">▼ TOCA PARA SEGUIR</div></div><div class="esc-bar"></div>
<div class="esc-cap"><div class="c1"></div><div class="c2"></div><div class="c3"></div></div>`;
      document.body.appendChild(e); this.el = e;
      // retrato de quien habla, luces de sirena y fogonazo
      const por = document.createElement('div'); por.className = 'esc-por'; por.innerHTML = '<img alt=""><canvas width="96" height="96"></canvas><span></span>'; const mid = e.querySelector('.esc-mid'); mid.insertBefore(por, mid.querySelector('.esc-who')); this.por = por;
      const luz = document.createElement('div'); luz.className = 'esc-luz'; e.insertBefore(luz, e.querySelector('.esc-shade')); this.luz = luz;
      const fl = document.createElement('div'); fl.className = 'esc-flash'; e.appendChild(fl); this.flash = fl;
      const q = (c) => e.querySelector(c);
      this.img = e.querySelector('.esc-img'); this.q = { fecha: q('.esc-fecha'), lugar: q('.esc-lugar'), who: q('.esc-who'), txt: q('.esc-txt'), hint: q('.esc-hint'), cap: q('.esc-cap'), opt: q('.esc-opt'), skip: q('.esc-skip') };
      e.addEventListener('pointerdown', (ev) => { if (ev.target.closest('.esc-skip') || ev.target.closest('.esc-opt')) return; ev.preventDefault(); this.next(); });
      this.q.skip.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); this.end(); });
      addEventListener('keydown', (ev) => { if (!this.active) return; if (ev.code === 'Space' || ev.code === 'Enter') { ev.preventDefault(); ev.stopPropagation(); this.next(); } else if (ev.code === 'Escape') { ev.preventDefault(); ev.stopPropagation(); this.end(); } }, true);
    },
    play(id, cb) {
      const sc = ESCENAS[id]; if (!sc) { cb && cb(); return; }
      this.build(); this.cur = sc; this.id = id; this.i = -1; this.cb = cb || null; this.active = true; this.wait = false;
      this.el.style.display = 'flex'; this.q.fecha.textContent = sc.fecha; this.q.lugar.textContent = sc.lugar; this.q.who.textContent = ''; this.q.txt.textContent = ''; this.q.opt.style.display = 'none';
      try { const im = this.img, u = 'assets/escenas/' + (ALIAS[id] || id) + '.webp', pre = new Image(); const fx = (FOCO[ALIAS[id] || id] != null ? FOCO[ALIAS[id] || id] : 50) + '%'; im.style.backgroundPosition = fx + ' 50%'; im.style.transformOrigin = fx + ' 50%'; im.style.opacity = 0; pre.onload = () => { if (this.id === id) { im.style.backgroundImage = 'url(' + u + ')'; im.style.opacity = 1; } }; pre.src = u; } catch (e) {}
      this.luz.style.display = sc.amb === 'sirena' ? 'block' : 'none';
      try { Snd.play('bajo'); if (sc.amb) { Snd.play(sc.amb === 'sirena' ? 'estatica' : 'estatica'); } } catch (e) {}
      const c = this.q.cap; c.querySelector('.c1').textContent = sc.cap[0]; c.querySelector('.c2').textContent = sc.cap[1]; c.querySelector('.c3').textContent = sc.fecha; c.style.display = 'flex'; c.style.opacity = 1;
      this.capT = setTimeout(() => { c.style.transition = 'opacity .6s'; c.style.opacity = 0; setTimeout(() => { c.style.display = 'none'; c.style.transition = ''; }, 620); this.next(); }, 2300);
    },
    type(text) { clearInterval(this.tmr); this.txt = text; this.pos = 0; this.q.txt.textContent = ''; this.q.hint.style.visibility = 'hidden'; this.typing = true;
      this.tmr = setInterval(() => { this.pos += 1; this.q.txt.textContent = this.txt.slice(0, this.pos); if (this.pos % 2 === 0 && this.txt[this.pos - 1] !== ' ') Snd.voz(this.cw); if (this.pos >= this.txt.length) this.doneLine(); }, 28); },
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
      this.cw = l.w; this.q.who.textContent = l.w; this.q.who.style.color = COL[l.w] || '#e7e5e4'; if (l.s) Snd.play(l.s);
      this.retrato(l.w); this.efecto(l.fx || ({ disparo: 'flash', frenazo: 'shake', puerta: 'shake', bajo: 'shake' })[l.s]);
      this.type(t);
    },
    retrato(w) {
      const por = this.por, im = por.querySelector('img'), cv = por.querySelector('canvas'), sp = por.querySelector('span');
      im.style.display = cv.style.display = sp.style.display = 'none';
      por.style.setProperty('--pc', COL[w] || '#fbbf24');
      const id = ({ MERCHE: 'merche', 'ÁNGEL': 'angel', TONI: 'toni', PACO: 'paco' })[w];
      if (id) { por.style.display = 'block'; im.src = 'assets/characters/' + id + '_portrait.webp'; im.style.display = 'block'; }
      else if (w === 'VARGAS') {
        por.style.display = 'block'; cv.style.display = 'block'; const c = cv.getContext('2d'), v = new Image(); v.onload = () => { c.clearRect(0, 0, 96, 96); c.fillStyle = '#1c1410'; c.fillRect(0, 0, 96, 96); c.imageSmoothingEnabled = false; c.drawImage(v, 55, 52, 56, 56, 0, 0, 96, 96); }; v.src = 'assets/lucha/vargas_side.webp';
      } else if (w === 'RADIO' || w === 'TELE') { por.style.display = 'block'; sp.style.display = 'flex'; sp.textContent = w === 'RADIO' ? '📻' : '📺'; }
      else por.style.display = 'none';
    },
    efecto(k) {
      if (!k) return;
      if (k === 'shake') { this.el.classList.remove('esc-shk'); void this.el.offsetWidth; this.el.classList.add('esc-shk'); setTimeout(() => this.el && this.el.classList.remove('esc-shk'), 420); }
      else if (k === 'flash') { this.flash.style.transition = 'none'; this.flash.style.opacity = 0.85; void this.flash.offsetWidth; this.flash.style.transition = 'opacity .3s'; this.flash.style.opacity = 0; this.efecto('shake'); }
    },
    end() { if (!this.active) return; this.por && (this.por.style.display = 'none'); this.luz && (this.luz.style.display = 'none'); clearInterval(this.tmr); clearTimeout(this.capT); this.active = false; this.typing = false; this.wait = false; this.q.cap.style.display = 'none'; this.el.style.display = 'none'; Snd.play('cinta'); const cb = this.cb; this.cb = null; Historia.vistas[this.id] = 1; try { cb && cb(); } catch (e) {} }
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
