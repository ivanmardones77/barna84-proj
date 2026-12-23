/* ===== ENCARGOS PERSONALES: cada protagonista tiene su propia historia, cosida a la principal =====
   - Tres encargos por personaje. Se abren con la campaña (M1 hecha, encerrona superada) y con la saga (acto III).
   - Solo juegas los del personaje que llevas: Ángel conduce, Merche se cuela, Toni se pega, Paco tira de agenda.
   - Usan lo que ya existe: robar y llevar coches, checkpoints, tirones, la caja fuerte (MG safe), el puente (MG hotwire),
     la lucha 1v1 (Lucha), la pelea de bandas (Arena), el calentón y la policía.
   - Lo que consigues en el tercer encargo ayuda en el final contra Vargas (más tiempo, menos policía, más botín).
   - Engancha sobre V5 (update/context/render/onBusted), Game.getActiveWaypoint, Game.updateHud y el guardado.      */
(function () {
  'use strict';
  const w = (o, k, fn) => { const f = o[k]; o[k] = function (...a) { return fn.call(this, f, ...a); }; };
  const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const pos = () => { const P = Game.player, v = P.inVehicle; return v ? { x: v.x, y: v.y } : { x: P.x, y: P.y }; };
  const zoneOf = (x, y) => (x < 0 || x > 2592) ? 5 : y < 1160 ? 1 : y < 1640 ? 2 : y < 2600 ? 3 : 4;
  const zoneOpen = (z) => typeof Zonas === 'undefined' || !Zonas.isOpen || Zonas.isOpen(z);
  const copsNear = (p, r) => Game.vehicles.some(c => c.isPoliceAI && Math.hypot(c.x - p.x, c.y - p.y) < r) || Game.peds.some(q => q.role === 'police' && q.hp > 0 && Math.hypot(q.x - p.x, q.y - p.y) < r * 0.8);
  const COL = { angel: '#fbbf24', merche: '#f472b6', toni: '#fb923c', paco: '#a3e635' };
  const NOM = { angel: 'ÁNGEL', merche: 'MERCHE', toni: 'TONI', paco: 'PACO' };

  // ---------- sitios (puertas de edificios que ya existen; se resuelven al arrancar) ----------
  const PLACES = {
    piso: 'piso_franco', billares: 'billares', bloques: 'bloques_besos', farmacia: 'farmacia_1', banco: 'banco_central', chato: 'bar_chato',
    farmacia2: 'farmacia_2', garaje: 'garajes', sagrada: 'sagrada_familia', fabrica: 'fabrica_besos', parroquia: 'esglesia', ramon: 'mina_ladrillo',
    chungos: 'rival_club', comisaria: 'comisaria', pension: 'pension'
  };
  const SP = {};
  const free = (x, y, r) => {
    const G = Game; if (!G.collidesWorld(x, y, r)) return { x, y };
    for (let d = 8; d < 360; d += 8) for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, nx = x + Math.cos(a) * d, ny = y + Math.sin(a) * d; if (!G.collidesWorld(nx, ny, r)) return { x: nx, y: ny }; }
    return { x, y };
  };
  const at = (k) => {
    if (Array.isArray(k)) return { x: k[0], y: k[1] };
    if (SP[k]) return SP[k];
    if (k === 'garaje') return (SP[k] = free(210, 880, 14));            // la puerta de los garajes da a la calle de la columna 2
    const b = Game.buildings.find(o => o.id === PLACES[k]);
    const p = b ? free(b.x + b.w / 2, b.y + b.h + 20, 14) : { x: 470, y: 600 };
    return (SP[k] = p);
  };

  // ---------- guion: tres encargos por personaje ----------
  // req: step = Game.campaignStep mínimo · saga = acto de la saga (Saga.s) mínimo
  // pasos: goto · steal · deliver · race · tirones · mg · fight · arena · multi  (ver Run.stepStart / Run.update)
  const R5 = [[720, 624], [720, 240], [1680, 240], [2160, 624], [1680, 1104], [720, 1104]];
  const DEFS = {
    angel: [
      { id: 'a1', t: 'LA BUJÍA DEL PRIMO', req: { step: 0 }, giver: 'garaje', gname: 'QUIQUE, EL PRIMO DE LA SEAT',
        intro: ['QUIQUE: Ángel, tío, que te debo una bujía y me la vas a cobrar ahora, ¿no? Pues mira: tengo un cliente que quiere un SEAT 1430 rojo. Entero. Sin un rasguño.',
          'ÁNGEL: ¿Y el cliente no tiene concesionario, o qué?', 'QUIQUE: El cliente tiene prisa y pocas preguntas. Tráelo a los garajes y te llevas 600 pelas. Con un arañazo, ni una.'],
        steps: [
          { k: 'steal', veh: 'seat1430', near: [1680, 240], hud: 'ROBA EL SEAT 1430 ROJO' },
          { k: 'deliver', to: 'garaje', hpMin: 0.75, time: 150, hud: 'LLÉVALO A LOS GARAJES SIN UN RASGUÑO' }],
        done: 'QUIQUE: ¡Como nuevo! Así da gusto, primo. Esto con la Seat no lo hacen ni los de la cadena de montaje.', rw: { pelas: 600, fama: 3, resp: 30 } },
      { id: 'a2', t: 'EL COPA DE LOS ZETAS', req: { step: 0 }, giver: 'garaje', gname: 'QUIQUE, EL PRIMO DE LA SEAT',
        intro: ['QUIQUE: Los Zetas me dejaron un Renault 5 Copa para afinarlo. Los mismos Zetas que os han vendido con Vargas, ¿eh?',
          'ÁNGEL: ¿Me estás diciendo lo que creo que me estás diciendo?', 'QUIQUE: Te digo que alguien tiene que probarlo. Una vuelta rápida por el Besòs y luego lo escondes en el piso franco. Que no se diga que no lo has rodado.'],
        steps: [
          { k: 'steal', veh: 'r5copa', near: 'garaje', hud: 'SÚBETE AL R5 COPA' },
          { k: 'race', pts: R5, time: 95, hud: 'VUELTA DE PRUEBA' },
          { k: 'deliver', to: 'piso', hud: 'ESCONDE EL COPA EN EL PISO FRANCO', noCops: true }],
        done: 'ÁNGEL: Ciento ochenta en la Meridiana con un coche que no es mío. Esto es lo más parecido a ser feliz que me ha pasado este año.', rw: { pelas: 900, fama: 4, resp: 40 }, flag: 'copa' },
      { id: 'a3', t: 'EL COCHE DE LA HUIDA', req: { step: 0 }, giver: 'garaje', gname: 'QUIQUE, EL PRIMO DE LA SEAT',
        intro: ['ÁNGEL: Quique, para ir a por Vargas necesito algo que aguante embestidas. Él va en un todoterreno y yo no pienso perder en una carrera.',
          'QUIQUE: Pues tráeme un Santana. Hay uno aparcado junto al Bloc Sant Ramon que no echa de menos nadie. Le meto un parachoques de camión y un motor que no es de serie.'],
        steps: [
          { k: 'steal', veh: 'santana', near: 'ramon', hud: 'ROBA EL SANTANA DEL BLOC SANT RAMON' },
          { k: 'deliver', to: 'garaje', hpMin: 0.4, hud: 'LLÉVALO A LOS GARAJES' },
          { k: 'mg', type: 'hotwire', at: 'garaje', label: 'PREPARAR\nMOTOR', icon: '🔧', title: '🔧 PREPARANDO EL MOTOR DEL SANTANA', hud: 'PREPARA EL MOTOR CON QUIQUE' }],
        done: 'QUIQUE: Ahí lo tienes. Si Vargas se escapa con esto detrás, es que ese hombre tiene un pacto con el diablo.', rw: { pelas: 800, fama: 6, resp: 60 }, flag: 'motor',
        bonus: 'Cuando persigas a Vargas tendrás 30 segundos más para pararlo.' }
    ],
    merche: [
      { id: 'm1', t: 'EL PLAZO DE LA PENSIÓN', req: { step: 0 }, giver: 'piso', gname: 'LA CABINA DEL PISO FRANCO',
        intro: ['LOLA (por teléfono): Nena, que ha venido otra vez el del banco. Con corbata. Ya sabes que los de corbata no traen nada bueno.',
          'MERCHE: Mama, tranquila. Que el plazo lo pago yo. Dame un rato.', 'MERCHE: Tres radiocasetes y la pensión respira. Pero sin que me vea la pasma, que si me pillan, mi madre se muere del disgusto antes que del banco.'],
        steps: [
          { k: 'tirones', n: 3, time: 200, heatMax: 3, hud: 'TRES TIRONES SIN LLAMAR LA ATENCIÓN' },
          { k: 'goto', to: 'piso', hud: 'VUELVE AL PISO FRANCO' }],
        done: 'MERCHE: Plazo pagado. El del banco se ha ido con la corbata entre las piernas. Ostres, qué gusto.', rw: { pelas: 300, fama: 3, resp: 40 }, flag: 'plazo' },
      { id: 'm2', t: 'LA RECETA DE VARGAS', req: { step: 0 }, giver: 'piso', gname: 'LA CABINA DEL PISO FRANCO',
        intro: ['MERCHE: El mancebo de la farmacia era de Vargas. Y Vargas firma las recetas raras con su nombre, que es muy chulo él.',
          'MERCHE: Si me cuelo y saco esas recetas, tenemos con qué apretarle. Pero entrar sin ruido: ni calentón, ni pasma cerca. Que soy La Gata, no un elefante.'],
        steps: [
          { k: 'goto', to: 'farmacia', label: 'COLARSE', icon: '🐈', hud: 'CUÉLATE EN LA FARMACIA DE GUARDIA', quiet: true },
          { k: 'mg', type: 'safe', at: 'farmacia', label: 'ABRIR\nARCHIVO', icon: '🗄️', title: '🗄️ EL ARCHIVO DEL MANCEBO', failHeat: 2, hud: 'ABRE EL ARCHIVO SIN QUE SALTE LA ALARMA' },
          { k: 'goto', to: 'piso', hud: 'VUELVE AL PISO FRANCO SIN COLA', noCops: true }],
        done: 'MERCHE: Recetas firmadas por el inspector Vargas. Con su firma de colegio de monjas. Esto vale más que la farmacia entera.', rw: { pelas: 700, fama: 4, resp: 50 }, flag: 'receta' },
      { id: 'm3', t: 'LAS TRES GRACIAS', req: { step: 0 }, giver: 'pension', gname: 'LOLA, EN LA PENSIÓN',
        intro: ['LOLA: Nena, han venido tres de Vargas. Dicen que si no aparece "lo suyo", la pensión arde. Y el loro les ha dicho de todo.',
          'MERCHE: Pues se acabó. Primero los saco de aquí a hostias. Y luego me cuelo en el Chato y le copio la libreta a Vargas. Si cae él, caemos todos menos nosotros.'],
        steps: [
          { k: 'arena', at: 'pension', label: 'ECHARLOS', icon: '🥊', waves: 2, title: 'MATONES EN LA PENSIÓN', hud: 'ECHA A LOS MATONES DE LA PENSIÓN' },
          { k: 'goto', to: 'chato', label: 'COLARSE', icon: '🐈', hud: 'CUÉLATE EN EL BAR EL CHATO', quiet: true },
          { k: 'mg', type: 'safe', at: 'chato', label: 'LA\nLIBRETA', icon: '📓', title: '📓 EL CAJÓN DE VARGAS', failHeat: 2, hud: 'COPIA LA LIBRETA DE VARGAS' },
          { k: 'goto', to: 'piso', hud: 'VUELVE AL PISO FRANCO SIN COLA', noCops: true }],
        done: 'MERCHE: Nombres, sobres, fechas. Toda la Barcelona que le debe algo a Vargas, copiada a boli Bic. Mi madre va a dormir tranquila por primera vez en un año.', rw: { pelas: 1500, fama: 8, resp: 80 }, flag: 'copia',
        bonus: 'Al final de la historia, la copia de la libreta te dará un buen pellizco extra.' }
    ],
    toni: [
      { id: 't1', t: 'MI BLOQUE, MIS NORMAS', req: { step: 0 }, giver: 'bloques', gname: 'LA SEÑORA ENCARNA, DEL TERCERO',
        intro: ['ENCARNA: Toni, hijo, hay un chaval de los Zetas vendiendo porquería en el portal. Delante de los críos.',
          'TONI: ¿En MI bloque? Señora Encarna, súbase a casa y ponga la tele. Que esto va a durar poco.'],
        steps: [
          { k: 'goto', to: 'bloques', label: '¡FUERA DE\nMI BLOQUE!', icon: '🥊', hud: 'BAJA AL PORTAL DE LOS BLOQUES' },
          { k: 'fight', at: 'bloques', rival: { name: 'CAMELLO DE LOS ZETAS', art: { npc: 9 }, lvl: 'normal', hp: 100, specials: ['litronazo'] }, hud: 'ÉCHALE DEL BLOQUE' }],
        done: 'TONI: Y que se lo cuente a sus jefes. En La Mina mando yo, tronco. Encarna, ya puede bajar a por el pan.', rw: { pelas: 500, fama: 4, resp: 50 } },
      { id: 't2', t: 'LO QUE VARGAS NO COBRARÁ', req: { step: 0 }, giver: 'billares', gname: 'EL CHATO VIEJO, EN LOS BILLARES',
        intro: ['TONI: Vargas tenía media barriada apuntada en su libreta. Gente que le debe pasta.', 'TONI: Pues ahora me la deben a mí. Tres morosos, una vuelta, y el que se ponga chulo, se come la barra del bar.'],
        steps: [
          { k: 'multi', pts: [{ at: 'farmacia2', name: 'EL DEL PARALELO' }, { at: 'ramon', name: 'EL DE SANT RAMON' }, { at: 'fabrica', name: 'EL DE LA FÁBRICA' }], label: 'APRETAR', icon: '💢', time: 260,
            each: 350, resist: { name: 'MOROSO CON MALAS PULGAS', art: { npc: 12 }, lvl: 'facil', hp: 80, specials: [] }, hud: 'COBRA A LOS TRES MOROSOS' }],
        done: 'TONI: Mil y pico pelas que Vargas ya no va a ver. Que le vayan dando, tronco.', rw: { pelas: 0, fama: 4, resp: 60 } },
      { id: 't3', t: 'CARA A CARA CON LOS ZETAS', req: { step: 0 }, giver: 'bloques', gname: 'LA SEÑORA ENCARNA, DEL TERCERO',
        intro: ['TONI: Los Zetas le hacen el trabajo sucio a Vargas. Si les corto la cabeza, Vargas se queda sin brazos.', 'TONI: Voy a su local de Bellvitge. Los que estén dentro, que se aparten. El Zeta Mayor, que se quede.'],
        steps: [
          { k: 'goto', to: 'chungos', label: 'ENTRAR', icon: '🚪', hud: 'VE AL LOCAL DE LOS ZETAS (LOS CHUNGOS)' },
          { k: 'arena', at: 'chungos', waves: 3, title: 'EL LOCAL DE LOS ZETAS', hud: 'LIMPIA EL LOCAL' },
          { k: 'fight', at: 'chungos', rival: { name: 'EL ZETA MAYOR', art: { story: 'rival' }, lvl: 'jefe', hp: 150, specials: ['cadenazo', 'cabezazo'], boss: 1 }, hud: 'TUMBA AL ZETA MAYOR' }],
        done: 'TONI: Se acabaron los Zetas. Cuando Vargas pida ayuda, no le va a contestar ni el contestador.', rw: { pelas: 1200, fama: 8, resp: 100 }, flag: 'zetas',
        bonus: 'Sin los Zetas, Vargas huirá con menos policía detrás.' }
    ],
    paco: [
      { id: 'p1', t: 'LA AGENDA', req: { step: 0 }, giver: 'piso', gname: 'LA CABINA DEL PISO FRANCO',
        intro: ['PACO: Si Vargas nos ha dejado tirados, hay que saber con quién podemos contar. Tres llamadas, tres cabinas. Que desde la del piso franco escucha hasta el portero.',
          'PACO: Y rapidito, que las monedas de cinco duros no crecen en los árboles.'],
        steps: [
          { k: 'multi', pts: [{ at: 'sagrada', name: 'CABINA DE LA SAGRADA FAMÍLIA' }, { at: 'fabrica', name: 'CABINA DE LA FÁBRICA' }, { at: 'billares', name: 'CABINA DE LOS BILLARES' }], label: 'LLAMAR', icon: '📞', time: 220,
            lines: ['PACO: ¿Mari? Soy yo. Sí, el de la boda de tu prima. Necesito un favor…', 'PACO: Cabo, cuánto tiempo. No, no he hecho nada. Todavía.', 'PACO: Rubio, ¿sigues con el Seat? Pues no lo vendas, que igual hace falta.'], hud: 'HAZ LAS TRES LLAMADAS' }],
        done: 'PACO: Agenda al día. Un primo, un cuñado y un cabo retirado. Con eso se monta un país.', rw: { pelas: 450, fama: 3, resp: 30 } },
      { id: 'p2', t: 'PINCHAR LA EMISORA', req: { step: 0 }, giver: 'piso', gname: 'LA CABINA DEL PISO FRANCO',
        intro: ['PACO: Mi cuñado el de la Telefónica dice que con la radio de un Zeta podemos escuchar a la pasma. Lo que dice Vargas, a quién manda y dónde.',
          'PACO: Hay uno aparcado junto a la Caja de Ahorros. Lo cogemos, lo llevamos a los garajes y mi cuñado hace el resto. Eso sí: cuando arranques, te van a buscar.'],
        steps: [
          { k: 'steal', veh: 'zeta', near: 'banco', hud: 'ROBA EL COCHE PATRULLA', heatOnSteal: 2 },
          { k: 'deliver', to: 'garaje', hpMin: 0.5, noCops: true, hud: 'LLÉVALO A LOS GARAJES SIN COLA' }],
        done: 'PACO: "Unidad catorce, café y porras en la calle Pujades." Escúchalos. Son como nosotros, pero con nómina.', rw: { pelas: 900, fama: 4, resp: 40 }, flag: 'emisora' },
      { id: 'p3', t: 'EL CABO ORTEGA', req: { step: 0 }, giver: 'parroquia', gname: 'EL CABO ORTEGA, EN LA PARROQUIA',
        intro: ['CABO ORTEGA: Paco, llevo treinta años en el cuerpo viendo a Vargas cobrar sobres. Aquí tienes lo que he ido guardando: fotos, fechas, matrículas.',
          'CABO ORTEGA: Llévaselo a Asuntos Internos, a la comisaría de distrito. A mí me conocen. A ti te van a seguir, así que despístalos antes de entrar.'],
        steps: [
          { k: 'goto', to: 'parroquia', label: 'COGER\nSOBRE', icon: '✉️', hud: 'RECOGE EL SOBRE DEL CABO' },
          { k: 'goto', to: 'comisaria', label: 'ENTREGAR', icon: '✉️', hud: 'LLEVA EL SOBRE A LA COMISARÍA DE DISTRITO', heatSet: 3, noCops: true }],
        done: 'PACO: Un quinqui entrando en comisaría por su propio pie. Si me ve mi madre, se le cae la dentadura.', rw: { pelas: 1000, fama: 6, resp: 60 }, flag: 'cabo',
        bonus: 'Asuntos Internos va detrás de Vargas: tendrás más tiempo para pararlo y, si te cogen, saldrás antes.' }
    ]
  };

  // ---------- estado ----------
  const E = {
    done: {}, flags: {}, seen: {}, act: null, cd: 0, tick: 0, ann: {},
    cid() { return (typeof CharArt !== 'undefined' && CharArt.crewIdOf) ? CharArt.crewIdOf(Game.player.charIdx) : (PROTAGONISTS[Game.player.charIdx] || {}).id; },
    list() { return DEFS[this.cid()] || []; },
    zonesOf(d) { const z = new Set([zoneOf(at(d.giver).x, at(d.giver).y)]); d.steps.forEach(s => { [s.to, s.at, s.near].forEach(k => { if (k) { const p = at(k); z.add(zoneOf(p.x, p.y)); } }); (s.pts || []).forEach(p => { const q = at(p.at || p); z.add(zoneOf(q.x, q.y)); }); }); return [...z]; },
    reqOk(d) {
      const G = Game, r = d.req || {};
      if (r.step != null && G.campaignStep < r.step) return false;
      if (r.saga != null && !(typeof Saga !== 'undefined' && Saga.on() && (Saga.s >= r.saga || Saga.ending))) return false;
      // desbloqueo total: el encargo abre por sí mismo las zonas que pisa (si no, las vallas de obras lo dejarían inalcanzable)
      try { if (this.next() === d) this.zonesOf(d).forEach(z => { if (!zoneOpen(z) && Zonas.open) Zonas.open[z] = true; }); } catch (e) { }
      return true;
    },
    next() { return this.list().find(d => !this.done[d.id]) || null; },
    avail() { const d = this.next(); return d && this.reqOk(d) ? d : null; },
    busy() { return (typeof Golpe !== 'undefined' && Golpe.ph > 0) || (typeof Saga !== 'undefined' && Saga.busy && Saga.busy()) || !!Game.player.activeMission; },
    save() { return { d: Object.keys(this.done), f: this.flags, a: Object.keys(this.ann) }; },
    load(o) { this.done = {}; (o.d || []).forEach(k => { this.done[k] = 1; }); this.flags = o.f || {}; this.ann = {}; (o.a || []).forEach(k => { this.ann[k] = 1; }); this.act = null; }
  };

  // ---------- partida en curso ----------
  const Run = {
    get s() { return E.act && E.act.d.steps[E.act.i]; },
    start(d) {
      closeModal();
      if (E.busy()) { showToast('📞 Termina primero lo que tienes entre manos'); return; }
      E.act = { d, i: -1, t: null, veh: null, got: {} };
      showToast(`📞 ${d.t}: ¡en marcha!`);
      this.next();
    },
    next() {
      const a = E.act; a.i++;
      if (a.i >= a.d.steps.length) return this.win();
      const s = a.d.steps[a.i]; a.got = {}; a.warn = 0;
      if (s.time) a.t = s.time;
      if (s.heatSet && Game.player.calenton < s.heatSet) Game.addCalenton(s.heatSet - Game.player.calenton);
      if (s.k === 'steal') this.spawnVeh(s);
      if (s.k === 'tirones') a.base = Game.stats.tirones || 0;
      if (s.k === 'race') a.cp = 0;
      if (s.k === 'multi') { a.left = s.pts.map((p, i) => i); a.resist = s.resist ? (Math.random() * s.pts.length) | 0 : -1; }
      try { Game.updateHud(); } catch (e) { }
    },
    spawnVeh(s) {
      const G = Game, c = at(s.near), spec = VEHICLES[s.veh];
      const p = G.curbSpot ? G.curbSpot(c.x + 40, c.y + 30, []) : { x: c.x, y: c.y + 40, angle: 0 };
      const v = { id: 'encargo_' + s.veh + '_' + Date.now(), specKey: s.veh, sprite: spec.sprite, parked: true, x: p.x, y: p.y, vx: 0, vy: 0, angle: p.angle || 0, hp: spec.maxHp, maxHp: spec.maxHp,
        sirenOn: false, isPoliceAI: false, isCivilTraffic: false, repainted: false, hasRadio: false, turnCd: 0, honkCd: 0, panicTimer: 0, encargo: true };
      G.vehicles.push(v); E.act.veh = v;
    },
    fail(msg) {
      const a = E.act; if (!a) return;
      if (a.veh && Game.player.inVehicle !== a.veh) { const v = a.veh; setTimeout(() => { if (Game.player.inVehicle !== v) v.gone = true; }, 20000); }
      E.act = null; E.cd = 20; showToast(msg + ' · Puedes repetirlo en un rato'); try { Game.updateHud(); } catch (e) { }
    },
    win() {
      const G = Game, P = G.player, d = E.act.d, r = d.rw || {};
      E.done[d.id] = 1; if (d.flag) E.flags[d.flag] = 1; E.act = null; E.cd = 6;
      if (r.pelas) P.pelas += r.pelas; if (r.resp) G.addRespect(r.resp); if (r.fama && typeof Fama !== 'undefined') Fama.add(r.fama, 'encargo');
      AudioEngine.playCash();
      const col = COL[E.cid()] || '#fbbf24';
      openModal(`✅ ${d.t}`, `<p style="margin:0 0 8px;color:${col}"><b>${NOM[E.cid()] || ''}</b> · encargo personal completado</p><p style="margin:0 0 8px">${d.done}</p>`
        + `<p style="margin:0;font-size:13px;color:#a8a29e">${r.pelas ? `+${fmt(r.pelas)} PTA · ` : ''}+${r.resp || 0} respeto${d.bonus ? `<br>⭐ ${d.bonus}` : ''}</p>`,
        `<button class="btn-84 btn-green" onclick="closeModal()">▶ SEGUIR</button>`);
      try { G.saveGame(true); G.updateHud(); } catch (e) { }
    },
    // acción del botón de contexto en el paso actual
    act() {
      const a = E.act, s = this.s, G = Game, P = G.player; if (!a || !s) return;
      if (s.k === 'goto') {
        if (s.quiet && (P.calenton > 0 || copsNear(pos(), 360))) { showToast('🐈 Así no: con calentón o con la pasma cerca te ven entrar. Despístalos primero'); return; }
        if (s.noCops && copsNear(pos(), 330)) { showToast('👮 Te siguen: despista a la pasma antes'); return; }
        this.next();
      } else if (s.k === 'mg') {
        if (MG.active) return;
        MG.start(s.type, { b: { name: a.d.t }, title: s.title, mana: (G.getChar().stats || {}).mana || 5, car: 'Santana', done: (r) => {
          if (r && r.cancelled) return; if (r && r.win) this.next();
          else { if (s.failHeat) G.addCalenton(s.failHeat); showToast(s.failHeat ? '🚨 ¡Alarma! Despista a la pasma y vuelve a intentarlo' : '🔧 No ha salido. Prueba otra vez'); }
        } });
      } else if (s.k === 'fight') this.fight(s.rival, () => this.next(), () => showToast('🤕 Te han tumbado. Recupérate y vuelve a por él'));
      else if (s.k === 'arena') {
        if (!window.Arena || Arena.on) return;
        Arena.start({ waves: s.waves || 2, title: s.title, onEnd: (win) => { if (win) this.next(); else showToast('🤕 Te han echado a ti. Cúrate y vuelve'); } });
      } else if (s.k === 'multi') {
        const i = this.nearMulti(); if (i < 0) return;
        const pay = () => { a.left = a.left.filter(k => k !== i); if (s.each) { P.pelas += s.each; AudioEngine.playCash(); G.addPopup(P.x, P.y - 24, `+${s.each} PTA`, '#4ade80'); }
          if (s.lines) showToast('📞 ' + s.lines[s.pts.length - 1 - a.left.length] ); else showToast(`💢 ${s.pts[i].name} paga sin rechistar`);
          if (!a.left.length) this.next(); else try { G.updateHud(); } catch (e) { } };
        if (i === a.resist) { showToast(`💢 ${s.pts[i].name} se pone chulo…`); this.fight(Object.assign({}, s.resist, { name: s.resist.name }), () => { a.resist = -1; pay(); }, () => showToast('🤕 Se te ha escapado. Vuelve a apretarle')); }
        else pay();
      }
    },
    fight(rival, ok, ko) {
      if (!window.Lucha || Lucha.on) return;
      Lucha.start({ rival: Object.assign({}, rival), venue: 'calle', onEnd: (win) => { if (win) ok(); else { Game.player.hp = Math.max(Game.player.hp, 25); ko(); } } });
    },
    nearMulti() { const a = E.act, s = this.s, p = pos(); let best = -1, bd = 70; a.left.forEach(i => { const q = at(s.pts[i].at), d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; best = i; } }); return best; },
    target() {
      const a = E.act, s = this.s; if (!a || !s) return null;
      if (s.k === 'steal') return a.veh ? { x: a.veh.x, y: a.veh.y } : null;
      if (s.k === 'race') return { x: s.pts[a.cp][0], y: s.pts[a.cp][1] };
      if (s.k === 'tirones') return null;
      if (s.k === 'multi') { const p = pos(); let b = null, bd = 1e9; a.left.forEach(i => { const q = at(s.pts[i].at), d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; b = q; } }); return b; }
      return at(s.to || s.at);
    },
    update(dt) {
      const a = E.act, s = this.s, G = Game, P = G.player; if (!a || !s) return;
      if (window.Lucha && Lucha.on) return; if (window.Arena && Arena.on) return; if (MG.active) return;
      if (a.t != null) { a.t -= dt; if (a.t <= 0) return this.fail('⌛ Se acabó el tiempo'); }
      const p = pos();
      if (s.heatMax && P.calenton >= s.heatMax) return this.fail('🚨 Demasiado jaleo: te has quemado');
      if (a.veh && (a.veh.gone || a.veh.hp <= 0 || !G.vehicles.includes(a.veh)) && (s.k === 'steal' || s.k === 'deliver' || s.k === 'race')) return this.fail('💥 El coche del encargo se ha perdido');
      if (s.k === 'steal') { if (P.inVehicle === a.veh) { if (s.heatOnSteal && P.calenton < s.heatOnSteal) G.addCalenton(s.heatOnSteal - P.calenton); this.next(); } }
      else if (s.k === 'deliver') {
        const q = at(s.to);
        if (P.inVehicle !== a.veh) { a.warn -= dt; if (a.warn <= 0) { a.warn = 6; showToast('🚗 Vuelve al coche del encargo'); } return; }
        if (Math.hypot(q.x - p.x, q.y - p.y) < 90) {
          if (s.noCops && copsNear(p, 330)) { a.warn -= dt; if (a.warn <= 0) { a.warn = 3; showToast('👮 Con la pasma detrás no: despístalos'); } return; }
          if (s.hpMin && a.veh.hp < a.veh.maxHp * s.hpMin) return this.fail('🔧 El coche está hecho polvo. Así no lo quiere nadie');
          a.veh.encargoDone = true; this.next();
        }
      } else if (s.k === 'race') {
        if (P.inVehicle !== a.veh) { a.warn -= dt; if (a.warn <= 0) { a.warn = 5; showToast('🏁 La vuelta es con el Copa'); } return; }
        const q = s.pts[a.cp];
        if (Math.hypot(q[0] - p.x, q[1] - p.y) < 70) { a.cp++; AudioEngine.playOneShot && AudioEngine.playOneShot(1200, 'square', 0.12, 0.04); if (a.cp >= s.pts.length) { a.t = null; this.next(); } }
      } else if (s.k === 'tirones') { if ((G.stats.tirones || 0) - a.base >= s.n) { a.t = null; this.next(); } }
      else if (s.k === 'goto' && !s.label) {
        const q = at(s.to);
        if (Math.hypot(q.x - p.x, q.y - p.y) < 80) {
          if (s.noCops && copsNear(p, 330)) { a.warn -= dt; if (a.warn <= 0) { a.warn = 3; showToast('👮 Te siguen: despístalos antes de entrar'); } return; }
          a.t = null; this.next();
        }
      }
    },
    context() {
      const a = E.act, s = this.s, p = pos(), col = COL[E.cid()] || '#fbbf24';
      if (!a || !s) return null;
      const bg = 'rgba(30,20,10,0.92)';
      if ((s.k === 'goto' && s.label) || s.k === 'mg' || s.k === 'fight' || s.k === 'arena') {
        const q = at(s.to || s.at); if (Math.hypot(q.x - p.x, q.y - p.y) > 70) return null;
        if (s.k === 'fight') return { type: 'v5', icon: '🥊', label: 'PELEAR', border: col, bg, run: () => this.act() };
        if (s.k === 'arena' && !s.label) return { type: 'v5', icon: '🥊', label: 'A POR\nELLOS', border: col, bg, run: () => this.act() };
        return { type: 'v5', icon: s.icon || '▶', label: s.label, border: col, bg, run: () => this.act() };
      }
      if (s.k === 'multi' && this.nearMulti() >= 0) return { type: 'v5', icon: s.icon || '▶', label: s.label, border: col, bg, run: () => this.act() };
      return null;
    }
  };

  // ---------- ofrecer el encargo ----------
  const Offer = {
    open(d) {
      const id = E.cid(), col = COL[id] || '#fbbf24', por = (typeof CharArt !== 'undefined' && CharArt.portraits && CharArt.portraits[id]) || '';
      const lines = d.intro.map(l => { const m = l.match(/^([^:]+):\s*(.*)$/); return m ? `<p style="margin:0 0 6px"><b style="color:${/ÁNGEL|MERCHE|TONI|PACO/.test(m[1]) ? col : '#e7e5e4'}">${m[1]}:</b> ${m[2]}</p>` : `<p style="margin:0 0 6px">${l}</p>`; }).join('');
      const n = E.list().indexOf(d) + 1;
      openModal(`📞 ${d.t}`, `<div style="display:flex;gap:10px;align-items:center;margin-bottom:8px">${por ? `<img src="${por}" style="width:64px;height:64px;border-radius:8px;border:2px solid ${col};object-fit:cover">` : ''}<div><div style="color:${col};font-weight:700">ENCARGO PERSONAL DE ${NOM[id]} · ${n}/3</div><div style="font-size:12px;color:#a8a29e">${d.gname}</div></div></div>${lines}`
        + `${d.bonus ? `<p style="margin:6px 0 0;font-size:12px;color:#fde68a">⭐ ${d.bonus}</p>` : ''}`,
        `<button class="btn-84 btn-amber" onclick="Encargos.accept()">👊 VAMOS</button> <button class="btn-84 btn-blue" onclick="closeModal()">Ahora no</button>`);
      Offer.cur = d;
    }
  };

  // ---------- integración ----------
  const Encargos = {
    E, DEFS,
    accept() { if (Offer.cur) Run.start(Offer.cur); },
    active() { return !!E.act; },
    update(dt) {
      if (typeof Game === 'undefined' || !Game.player) return;
      const ts = document.getElementById('titleScreen'), ip = document.getElementById('introPoster');
      if ((ts && ts.style.display !== 'none') || (ip && ip.offsetParent !== null)) return;
      if (E.cd > 0) E.cd -= dt;
      if (E.act) { Run.update(dt); return; }
      E.tick -= dt; if (E.tick > 0) return; E.tick = 1.5;
      const d = E.avail();
      if (d && !E.ann[d.id] && !E.busy() && !(typeof Escena !== 'undefined' && Escena.active)) {
        E.ann[d.id] = 1; Game.notify('📞', `ENCARGO PERSONAL: ${d.t} · ${d.gname}`, 'info');
        try { AudioEngine.playOneShot(1300, 'square', 0.12, 0.04); setTimeout(() => AudioEngine.playOneShot(1000, 'square', 0.12, 0.04), 160); } catch (e) { }
      }
    },
    context() {
      if (E.act) return Run.context();
      const d = E.avail(); if (!d || E.cd > 0) return null;
      const g = at(d.giver), p = pos(); if (Math.hypot(g.x - p.x, g.y - p.y) > 60 || Game.player.inVehicle) return null;
      return { type: 'v5', icon: '📞', label: 'ENCARGO\n' + NOM[E.cid()], border: COL[E.cid()], bg: 'rgba(30,20,10,0.92)', run: () => (E.busy() ? showToast('📞 Termina primero lo que tienes entre manos') : Offer.open(d)) };
    },
    waypoint() {
      if (E.act) { const t = Run.target(); return t ? { x: t.x, y: t.y, color: COL[E.cid()] } : null; }
      return null;
    },
    ring(ctx, x, y, col, txt, icon) {
      const G = Game, pu = 0.5 + 0.5 * Math.sin(G.tick * 4);
      ctx.save(); ctx.strokeStyle = col; ctx.globalAlpha = 0.55 + 0.4 * pu; ctx.lineWidth = 3; ctx.setLineDash([7, 5]); ctx.lineDashOffset = -G.tick * 16;
      ctx.beginPath(); ctx.arc(x, y, 30 + pu * 4, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
      if (txt && G.nearP(x, y, 260)) { ctx.font = 'bold 11px "Share Tech Mono", monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#000'; ctx.fillText(txt, x + 1, y - 37); ctx.fillStyle = col; ctx.fillText(txt, x, y - 38); }
      if (icon) { ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(icon, x, y - 52 + Math.sin(G.tick * 3) * 3); }
      ctx.restore();
    },
    renderWorld(ctx) {
      const col = COL[E.cid()] || '#fbbf24';
      if (!E.act) { const d = E.avail(); if (d && E.cd <= 0) { const g = at(d.giver); this.ring(ctx, g.x, g.y, col, 'ENCARGO DE ' + NOM[E.cid()], '📞'); } return; }
      const a = E.act, s = Run.s; if (!s) return;
      if (s.k === 'race') { const q = s.pts[a.cp]; this.ring(ctx, q[0], q[1], col, `CONTROL ${a.cp + 1}/${s.pts.length}`, '🏁'); }
      else if (s.k === 'multi') a.left.forEach(i => { const q = at(s.pts[i].at); this.ring(ctx, q.x, q.y, col, s.pts[i].name, s.icon); });
      else if (s.k === 'steal' && a.veh) this.ring(ctx, a.veh.x, a.veh.y, col, VEHICLES[a.veh.specKey].name.toUpperCase(), '🔑');
      else if (s.k !== 'tirones') { const q = at(s.to || s.at); this.ring(ctx, q.x, q.y, col, '', s.icon || '📍'); }
    },
    hudText() {
      const a = E.act, s = Run.s; if (!a || !s) return null;
      let t = s.hud || a.d.t;
      if (s.k === 'tirones') t += ` ${Math.min(s.n, (Game.stats.tirones || 0) - a.base)}/${s.n}`;
      if (s.k === 'race') t += ` · ${a.cp}/${s.pts.length}`;
      if (s.k === 'multi') t += ` · ${s.pts.length - a.left.length}/${s.pts.length}`;
      if (a.t != null) t += ` · ⏱ ${Math.ceil(a.t)}s`;
      return `${NOM[E.cid()]}: ${t}`;
    }
  };
  window.Encargos = Encargos;

  // enganches
  w(Game, 'init', function (o, ...a) { E.load({}); return o.apply(this, a); });
  w(V5, 'update', function (o, dt) { o.call(this, dt); try { Encargos.update(dt); } catch (e) { console.error(e); } });
  w(V5, 'context', function (o) { return Encargos.context() || o.call(this); });
  w(V5, 'renderWorld', function (o, ctx) { o.call(this, ctx); try { Encargos.renderWorld(ctx); } catch (e) { } });
  w(V5, 'onBusted', function (o) { if (E.act) Run.fail('⛓ Te han trincado. El encargo se va al garete'); o.call(this); });
  w(Game, 'getActiveWaypoint', function (o) { return Encargos.waypoint() || o.call(this); });
  w(Game, 'updateHud', function (o) { o.call(this); const t = Encargos.hudText(), mb = document.getElementById('hudMissionBanner'); if (t && mb) mb.textContent = t; });
  w(Game, 'saveExtra', function (o) { const r = o.call(this) || {}; r.encargos = E.save(); return r; });
  w(Game, 'loadExtra', function (o, e) { o.call(this, e); E.load((e && e.encargos) || {}); });

  // el tercer encargo de cada uno ayuda en el final
  if (typeof Saga !== 'undefined') {
    w(Saga, 'spawnVargas', function (o) {
      const r = o.call(this); if (!r) return r;
      const F = E.flags, P = Game.player, msg = [];
      if (F.motor) { this.st.t += 30; msg.push('el Santana de Quique: +30 s'); }
      if (F.cabo) { this.st.t += 20; msg.push('Asuntos Internos aprieta: +20 s'); }
      if (F.zetas) { P.calenton = Math.min(P.calenton, 1); msg.push('sin los Zetas, menos policía'); }
      if (msg.length) setTimeout(() => Game.notify('⭐', msg.join(' · '), 'info'), 1200);
      return r;
    });
    w(Saga, 'end', function (o, kind) {
      const P = Game.player, F = E.flags, before = P.pelas;
      o.call(this, kind);
      if (kind === 'preso' && F.cabo) { P.pelas += Math.floor(before * 0.25); setTimeout(() => Game.notify('✉️', 'El cabo Ortega declara a tu favor: te quedas con más ahorros', 'info'), 2500); }
      if (F.copia && kind !== 'preso') { const b = kind === 'costa' ? 5000 : 3000; P.pelas += b; setTimeout(() => Game.notify('📓', `La copia de la libreta de Vargas: +${fmt(b)} PTA`, 'info'), 2500); }
      if (F.receta && kind === 'costa') { P.pelas += 1000; }
      try { Game.saveGame(true); } catch (e) { }
    });
  }
})();
