/* ===== RADIO CON LOCUTOR: mientras conduces con la radio puesta (rumba, synth o makina) salen "cortes" de la emisora:
   noticias que reaccionan a lo que haces (robos, atropellos, carreras, calentón, lluvia, noche...), anuncios inventados
   de los 80 y el título de lo que suena (grupos inventados). Es un rótulo con un pitidito de sintonía, sin audios ni imágenes. ===== */
(function () {
  'use strict';
  const ST = { 0: 'RADIO RUMBA QUINQUI', 1: "BARNA SYNTH '84", 3: 'MAKINA DEL BESÒS' };   // la policial (2) y RADIO OFF (4) no tienen locutor
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  const ANUNCIOS = [
    'Bar La Parra: tortilla, caracoles y clientes que no hacen preguntas. Frente al mercado.',
    'Taller Hermanos Paco: le dejamos el coche como nuevo. El motor ya es otra conversación.',
    'Pensión Las Tres Gracias, en el Poble Sec. Habitaciones con vistas a la ropa tendida. Pregunte por Merche, y si está su madre, no.',
    'Gestoría Pastor e Hijos. Si Hacienda llama, no estamos. Si llama el banco, tampoco.',
    'Seguros La Ceguera: cobertura total contra todo, menos contra lo que pase.',
    'Discoteca Neón Besòs: barra libre hasta que lleguen los maderos. Entrada con consumición y DNI falso.',
    'Colonia Eau de Barrio 84, para el hombre que no se ducha, pero se perfuma.',
    'Kiosko Lola: tebeos, pipas, chupa-chups y la bolsa de las pipas más barata del distrito.',
    'Electrodomésticos Cuñao: televisores en color, lavadoras y neveras. Todo con factura (casi todo).',
    'Autoescuela El Volante Feliz. Aprobamos a todos. A veces al primer intento, a veces al tercero.',
    'Peluquería Mari Tecno. Permanente, mechas californianas y cardado a prueba de viento del Garraf.'
  ];
  const CANCIONES = {
    0: ['Los Hermanos Navaja · "Marrón en el Besòs"', 'Mari Carmen y los Seiscientos · "Seat 600, mi amor"', 'Rumbas del Raval · "Al talego con salero"', 'El Chato Jr. · "Perdona, agente"', 'Los de la Esquina · "Pa mi barrio, la rumba"'],
    1: ['Pili Tecno · "Cinta virgen"', 'Sintético Besòs · "Neón en el Paral·lel"', 'Marcianos del Poble Sec · "Fa fred a l\'espai"', 'Kiko Chip · "Spectrum de madrugada"', 'La Banda del Walkman · "Rebobina"'],
    3: ['DJ Besòs · "Bombo hasta el amanecer"', 'MC Talego · "Makina, makina"', 'Los Pirados del 83 · "Fiesta en la nave"', 'Dúo Dinamita Sur · "Más fuerte, nen"']
  };
  const LOCUTOR = {
    0: ['Aquí Radio Rumba Quinqui, que no se pare la fiesta.', 'Y ahora, para los que no duermen: otra rumbita.', 'Rumba y barrio, compañeros.'],
    1: ["Barna Synth '84, el sonido del futuro, para gente con casete.", 'La noche es electrónica. Y el casete se está acabando.', 'Moderneo del bueno, sin fecha de caducidad.'],
    3: ['Makina del Besòs, nen. Sube el volumen, que se caen los vecinos.', 'Esto no para. Esto no para hasta las siete.', 'Bombo, bombo y más bombo. Los vecinos, ya los avisaremos.']
  };

  // noticias que dependen de lo que has hecho desde el último corte (Game.stats) y del estado del mundo
  const REACT = [
    { k: 'puentes', t: ['Se reportan robos de coches en el Centro. Los vecinos piden más farolas y menos listos.', 'La Guardia Urbana investiga una oleada de coches que arrancan solos. Misterio total.'] },
    { k: 'atropellos', t: ['Un conductor temerario pone a prueba la paciencia de los peatones. Se recomienda mirar antes de cruzar. Y después de cruzar.', 'Un vehículo "sin rumbo" siembra el pánico en la acera. Hay quejas. Hay muchas quejas.'] },
    { k: 'tirones', t: ['Aumentan los tirones de radiocasetes. Se aconseja no dejar los cassettes a la vista.', 'Bajan los casetes en los coches aparcados. La Guardia Urbana no sabe nada, como siempre.'] },
    { k: 'carreras', t: ['Carreras ilegales en el Paral·lel. La autoridad lo niega y suda.', 'Alguien corre por Barcelona como si no hubiera mañana. El mañana, de momento, sigue ahí.'] },
    { k: 'repartos', t: ['Un repartidor en moto bate el récord del bocadillo caliente en la ciudad. Sin casco y con salsa.', 'La moto de reparto vuelve a ganar a los semáforos. Los semáforos no dicen nada.'] },
    { k: 'bajas', t: ['Un altercado deja varios heridos en un bar. Fuentes del barrio dicen que "se cayó por las escaleras".', 'Peleas en el Raval. Los testigos no han visto nada, como suele ser costumbre.'] },
    { k: 'derrapes', t: ['Un coche derrapa con clase en el Eixample. Los vecinos aplauden a escondidas.', 'Se escuchan neumáticos chirriando por el casco antiguo. Los del primero ya llaman al administrador.'] }
  ];

  const Loc = {
    next: 12, last: {}, shown: 0, el: null, tmr: 0,
    ui() { if (this.el) return this.el; const e = document.createElement('div'); e.id = 'locutor'; e.className = 'mono'; document.body.appendChild(e);
      const s = document.createElement('style'); s.textContent = '#locutor{position:fixed;left:50%;transform:translateX(-50%);top:calc(var(--hudB,96px) + 64px);max-width:min(70vw,520px);z-index:44;background:rgba(15,23,42,.88);border:1px solid #7dd3fc;border-left:4px solid #7dd3fc;color:#e0f2fe;font-size:11px;line-height:1.35;padding:5px 9px;border-radius:3px;display:none;pointer-events:none;text-shadow:0 0 6px rgba(125,211,252,.35)}#locutor b{color:#7dd3fc;letter-spacing:1px;display:block;font-size:10px;margin-bottom:1px}';
      document.head.appendChild(s); return (this.el = e); },
    say(station, head, text) {
      if (typeof Escena !== 'undefined' && Escena.active) return;
      const e = this.ui(); e.innerHTML = '<b>📻 ' + ST[station] + (head ? ' · ' + head : '') + '</b>' + text; e.style.display = 'block';
      clearTimeout(this.tmr); this.tmr = setTimeout(() => { e.style.display = 'none'; }, Math.min(9000, 3600 + text.length * 55));
      try { const A = AudioEngine; [0, 0.09, 0.18].forEach((t, i) => setTimeout(() => A.playOneShot([880, 1175, 988][i], 'triangle', 0.1, 0.035), t * 1000)); } catch (er) {}
    },
    deltas() { const S = Game.stats || {}, out = []; REACT.forEach(r => { const d = (S[r.k] || 0) - (this.last[r.k] || 0); if (d > 0) out.push([d, r]); }); Object.assign(this.last, S); return out; },
    mundo(station) {                                             // noticias según el estado del mundo
      const G = Game, P = G.player, o = [];
      if (G.weather === 'RAIN') o.push('Llueve en Barcelona, para variar. Paraguas, prudencia y cuidado con los charcos del Paral·lel.');
      if (G.timeOfDay === 'NIGHT') o.push('A estas horas solo circulan taxis, camareros y gente con prisas. Y alguno con malas pulgas.');
      if (P.calenton >= 3) o.push('Tensión policial en la ciudad. Se recomienda mantener la calma. Y no salir de casa, si es posible.');
      if (typeof Fama !== 'undefined' && Fama.stars() >= 3) o.push('Un nombre empieza a sonar en el hampa. Esta emisora no lo dice, por si acaso.');
      if (typeof Historia !== 'undefined' && Historia.flags && Historia.flags.pension) o.push('Vecinos de una pensión del Poble Sec colaboran para pagar el plazo. Se desconoce quién les hizo llegar el dinero.');
      return o.length ? pick(o) : null;
    },
    corte(station) {
      const d = this.deltas().sort((a, b) => b[0] - a[0]);
      let head = 'ÚLTIMA HORA', text;
      if (d.length && Math.random() < 0.8) text = pick(d[0][1].t);
      else if ((text = this.mundo(station)) && Math.random() < 0.6) { /* noticia del mundo */ }
      else { const r = Math.random(); if (r < 0.45) { head = 'PUBLICIDAD'; text = pick(ANUNCIOS); } else if (r < 0.85) { head = 'AHORA SUENA'; text = '♪ ' + pick(CANCIONES[station]); } else { head = ''; text = pick(LOCUTOR[station]); } }
      this.say(station, head, text);
    },
    tick() {
      if (typeof Game === 'undefined' || !Game.player || typeof AudioEngine === 'undefined') return;
      const ts = document.getElementById('titleScreen'); if (ts && ts.style.display !== 'none') return;
      const A = AudioEngine, st = A.stationIdx;
      if (!ST[st] || !A.enabled || !Game.player.inVehicle || (typeof Interior !== 'undefined' && Interior.on) || (typeof MG !== 'undefined' && MG.active)) { return; }
      if ((typeof Escena !== 'undefined' && Escena.active)) return;
      if (!this.inited) { this.inited = 1; this.last = Object.assign({}, Game.stats || {}); }
      if (--this.next > 0) return;
      this.next = 38 + Math.floor(Math.random() * 30); this.corte(st);
    }
  };
  window.Locutor = Loc;
  setInterval(() => { try { Loc.tick(); } catch (e) {} }, 1000);
  // al cambiar de emisora, el locutor se presenta con lo que suena
  const o = AudioEngine.cycleRadio; AudioEngine.cycleRadio = function () { o.apply(this, arguments); const st = this.stationIdx; if (ST[st] && Game.player && Game.player.inVehicle) setTimeout(() => Loc.say(st, 'AHORA SUENA', '♪ ' + pick(CANCIONES[st])), 700); };
})();
