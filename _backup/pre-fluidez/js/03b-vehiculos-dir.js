    /* ===== VEHÍCULOS 2.5D DIRECCIONALES (packs de arte de GPT) =====
       Cada vehículo con pack se dibuja desde un atlas de 8 vistas (E, SE, S, SW, W, NW, N, NE) en vez de rotar el sprite cenital.
       Atlas: 4x2 celdas. Por defecto 160x144 con pivote de suelo (80, 88); los grandes declaran fw/fh/px/py (p. ej. 256x192, 128,116).
       Ángulo 0 = derecha, positivo horario.
       Añadir un modelo: copiar su atlas a assets/vehicles/, una línea en DIR_VEH_PACKS (src + escala del manifest)
       y enlazarlo con su vehículo: dirPack en VEHICLES o una línea en DIR_VEH_BY_KEY. Cada atlas se descarga la primera vez que ese coche sale en pantalla.
       Si no carga, el coche se dibuja con el render cenital antiguo (spec.sprite). Comparar: #legacycars. */
    const DIR_VEH_PACKS = {
      seat600:  { src: 'assets/vehicles/seat600_cream_8dir.webp', scale: 0.385 },
      seat127:  { src: 'assets/vehicles/seat127_orange_8dir.webp', scale: 0.385 },
      r4l:      { src: 'assets/vehicles/renault4l_blue_8dir.webp', scale: 0.38 },
      c2cv:     { src: 'assets/vehicles/citroen2cv_burgundy_8dir.webp', scale: 0.39 },
      solara:   { src: 'assets/vehicles/talbot_solara_olive_8dir.webp', scale: 0.41 },
      seat131p: { src: 'assets/vehicles/seat131_patrol_8dir.webp', scale: 0.40,
                  // luz del techo por vista: [x, y] en px de celda (de los visibleBounds del manifest)
                  beacon: [[80, 40], [72, 33], [80, 35], [88, 33], [80, 40], [80, 34], [80, 36], [80, 34]] },
      vespa:    { src: 'assets/vehicles/vespa_turquoise_8dir.webp', scale: 0.36 },
      mobylette:{ src: 'assets/vehicles/mobylette_burgundy_8dir.webp', scale: 0.36 },
      // pack 03 - servicios urbanos
      taxi:     { src: 'assets/vehicles/taxi_barcelona_8dir.webp', scale: 0.4275 },
      ebro:     { src: 'assets/vehicles/ebro_delivery_8dir.webp', scale: 0.4583 },
      ambul:    { src: 'assets/vehicles/ambulance_cruz_roja_8dir.webp', scale: 0.4500,
                  beacon: [[80, 36], [74, 30], [80, 31], [86, 30], [80, 36], [80, 31], [80, 33], [80, 31]] },
      santana:  { src: 'assets/vehicles/santana_4x4_8dir.webp', scale: 0.4254 },
      pegaso:   { src: 'assets/vehicles/pegaso6038_tmb_8dir.webp', scale: 0.4522, fw: 256, fh: 192, px: 128, py: 116 },
      basura:   { src: 'assets/vehicles/garbage_truck_8dir.webp', scale: 0.41, fw: 256, fh: 192, px: 128, py: 116 },
      // pack 04 - especiales y deportivas
      r5copa:   { src: 'assets/vehicles/r5copa_84_8dir.webp', scale: 0.3806 },
      s1430:    { src: 'assets/vehicles/seat1430_red_84_8dir.webp', scale: 0.4143 },
      lechera:  { src: 'assets/vehicles/lechera_84_8dir.webp', scale: 0.4714 },
      blindado: { src: 'assets/vehicles/blindado_84_8dir.webp', scale: 0.4583 },
      bultaco:  { src: 'assets/vehicles/bultaco_sherpa_84_8dir.webp', scale: 0.3729 },
      montesa:  { src: 'assets/vehicles/montesa_cota_84_8dir.webp', scale: 0.3729 },
      limo:     { src: 'assets/vehicles/limousine_84_8dir.webp', scale: 0.406, fw: 224, fh: 160, px: 112, py: 98 },
      motopoli: { src: 'assets/vehicles/moto_poli_84_8dir.webp', scale: 0.356, moto: 1 },
      // pack 06 - coches antiguos actualizados y variantes del 1430
      dyane:    { src: 'assets/vehicles/dyane6_84_8dir.webp', scale: 0.40 },
      familiar: { src: 'assets/vehicles/familiar_84_8dir.webp', scale: 0.4143 },
      panda:    { src: 'assets/vehicles/panda_urbana_84_8dir.webp', scale: 0.3732 },
      zeta:     { src: 'assets/vehicles/horizon_zeta_84_8dir.webp', scale: 0.4143 },
      s1430b:   { src: 'assets/vehicles/seat1430_blue_84_8dir.webp', scale: 0.4143 },
      s1430y:   { src: 'assets/vehicles/seat1430_yellow_84_8dir.webp', scale: 0.4143 },
      // pack 06 - motos con piloto (celdas 160x192): solo cuando alguien la conduce
      vespa_r:    { src: 'assets/vehicles/vespa_turquoise_ridden_8dir.webp', scale: 0.36, fh: 192, moto: 1 },
      moby_r:     { src: 'assets/vehicles/mobylette_ridden_burgundy_22.webp', scale: 0.36, fw: 104, fh: 96, moto: 1 },   // pack 22: color granate corregido
      montesa_r:  { src: 'assets/vehicles/montesa_cota_ridden_8dir.webp', scale: 0.3729, fh: 192, moto: 1 },
      bultaco_r:  { src: 'assets/vehicles/bultaco_sherpa_ridden_8dir.webp', scale: 0.3729, fh: 192, moto: 1 },
      motopoli_r: { src: 'assets/vehicles/moto_poli_ridden_8dir.webp', scale: 0.3559, fh: 192, moto: 1 },
      vespino_r:  { src: 'assets/vehicles/vespino_alx_ridden_8dir.webp', scale: 0.3958, fh: 192, moto: 1 },
      derbi_r:    { src: 'assets/vehicles/derbi_variant_ridden_8dir.webp', scale: 0.40, fh: 192, moto: 1 },
      // pack 22: especiales
      vargas:       { src: 'assets/vehicles/vargas_4x4_22.webp', scale: 0.4254 },
      patrulla_open:{ src: 'assets/vehicles/patrulla_ctrl_open_22.webp', scale: 0.40, fw: 192, fh: 144 },
      vespino_p:    { src: 'assets/vehicles/vespino_park_proxy_22.webp', scale: 0.3958, fw: 104, fh: 80, moto: 1 },
      derbi_p:      { src: 'assets/vehicles/derbi_park_proxy_22.webp', scale: 0.40, fw: 104, fh: 80, moto: 1 },
      // pack 22: el protagonista en cada moto (moto_protagonista)
      'bultaco_angel': { src: 'assets/vehicles/bultaco_sherpa_rider_angel_22.webp', scale: 0.3729, fw: 128, fh: 104, moto: 1 },
      'bultaco_merche': { src: 'assets/vehicles/bultaco_sherpa_rider_merche_22.webp', scale: 0.3729, fw: 128, fh: 104, moto: 1 },
      'bultaco_paco': { src: 'assets/vehicles/bultaco_sherpa_rider_paco_22.webp', scale: 0.3729, fw: 128, fh: 104, moto: 1 },
      'bultaco_toni': { src: 'assets/vehicles/bultaco_sherpa_rider_toni_22.webp', scale: 0.3729, fw: 128, fh: 104, moto: 1 },
      'derbi_angel': { src: 'assets/vehicles/derbi_variant_rider_angel_22.webp', scale: 0.4000, fw: 116, fh: 104, moto: 1 },
      'derbi_merche': { src: 'assets/vehicles/derbi_variant_rider_merche_22.webp', scale: 0.4000, fw: 116, fh: 104, moto: 1 },
      'derbi_paco': { src: 'assets/vehicles/derbi_variant_rider_paco_22.webp', scale: 0.4000, fw: 116, fh: 104, moto: 1 },
      'derbi_toni': { src: 'assets/vehicles/derbi_variant_rider_toni_22.webp', scale: 0.4000, fw: 116, fh: 104, moto: 1 },
      'mobylette_angel': { src: 'assets/vehicles/mobylette_burgundy_rider_angel_22.webp', scale: 0.3600, fw: 104, fh: 96, moto: 1 },
      'mobylette_merche': { src: 'assets/vehicles/mobylette_burgundy_rider_merche_22.webp', scale: 0.3600, fw: 104, fh: 96, moto: 1 },
      'mobylette_paco': { src: 'assets/vehicles/mobylette_burgundy_rider_paco_22.webp', scale: 0.3600, fw: 104, fh: 96, moto: 1 },
      'mobylette_toni': { src: 'assets/vehicles/mobylette_burgundy_rider_toni_22.webp', scale: 0.3600, fw: 104, fh: 96, moto: 1 },
      'montesa_angel': { src: 'assets/vehicles/montesa_cota_rider_angel_22.webp', scale: 0.3729, fw: 128, fh: 92, moto: 1 },
      'montesa_merche': { src: 'assets/vehicles/montesa_cota_rider_merche_22.webp', scale: 0.3729, fw: 128, fh: 92, moto: 1 },
      'montesa_paco': { src: 'assets/vehicles/montesa_cota_rider_paco_22.webp', scale: 0.3729, fw: 128, fh: 92, moto: 1 },
      'montesa_toni': { src: 'assets/vehicles/montesa_cota_rider_toni_22.webp', scale: 0.3729, fw: 128, fh: 92, moto: 1 },
      'moto_poli_angel': { src: 'assets/vehicles/moto_poli_rider_angel_22.webp', scale: 0.3559, fw: 128, fh: 104, moto: 1 },
      'moto_poli_merche': { src: 'assets/vehicles/moto_poli_rider_merche_22.webp', scale: 0.3559, fw: 128, fh: 104, moto: 1 },
      'moto_poli_paco': { src: 'assets/vehicles/moto_poli_rider_paco_22.webp', scale: 0.3559, fw: 128, fh: 104, moto: 1 },
      'moto_poli_toni': { src: 'assets/vehicles/moto_poli_rider_toni_22.webp', scale: 0.3559, fw: 128, fh: 104, moto: 1 },
      'vespa_angel': { src: 'assets/vehicles/vespa_turquoise_rider_angel_22.webp', scale: 0.3600, fw: 104, fh: 88, moto: 1 },
      'vespa_merche': { src: 'assets/vehicles/vespa_turquoise_rider_merche_22.webp', scale: 0.3600, fw: 104, fh: 88, moto: 1 },
      'vespa_paco': { src: 'assets/vehicles/vespa_turquoise_rider_paco_22.webp', scale: 0.3600, fw: 104, fh: 88, moto: 1 },
      'vespa_toni': { src: 'assets/vehicles/vespa_turquoise_rider_toni_22.webp', scale: 0.3600, fw: 104, fh: 88, moto: 1 },
      'vespino_angel': { src: 'assets/vehicles/vespino_alx_rider_angel_22.webp', scale: 0.3958, fw: 104, fh: 96, moto: 1 },
      'vespino_merche': { src: 'assets/vehicles/vespino_alx_rider_merche_22.webp', scale: 0.3958, fw: 104, fh: 96, moto: 1 },
      'vespino_paco': { src: 'assets/vehicles/vespino_alx_rider_paco_22.webp', scale: 0.3958, fw: 104, fh: 96, moto: 1 },
      'vespino_toni': { src: 'assets/vehicles/vespino_alx_rider_toni_22.webp', scale: 0.3958, fw: 104, fh: 96, moto: 1 },
    };
    // Vehículos que ya existían en el motor (algunos se definen en scripts posteriores, como el autobús).
    // El SEAT 1430 solo tiene arte en rojo: las versiones azul, amarilla y repintada (otro sprite) siguen con el cenital.
    const DIR_VEH_BY_KEY = { taxi: 'taxi', avia: 'ebro', ambulancia: 'ambul', santana: 'santana', bus: 'pegaso',
      r5copa: 'r5copa', seat1430: 's1430', lechera: 'lechera', blindado: 'blindado', bultaco: 'bultaco', montesa: 'montesa',
      dyane6: 'dyane', familiar: 'familiar', panda: 'panda', zeta: 'zeta', moto_poli: 'motopoli' };
    // Por color/sprite efectivo del coche (1430 azul y amarillo, coches convertidos en patrulla Zeta)
    const DIR_VEH_BY_SPRITE = { seat1430_blue: 's1430b', seat1430_yellow: 's1430y', horizon_zeta: 'zeta', panda_urbana: 'panda', vargas4x4: 'vargas' };
    // Motos aparcadas sin arte propio hasta el pack 22
    const DIR_VEH_PARKED = { vespino: 'vespino_p', derbi: 'derbi_p' };
    // Motos con piloto: se usan solo si alguien la conduce; aparcadas, su arte vacío (o el sprite antiguo si no hay)
    const DIR_VEH_RIDDEN = { vespa: 'vespa_r', mobylette: 'moby_r', montesa: 'montesa_r', bultaco: 'bultaco_r', moto_poli: 'motopoli_r', vespino: 'vespino_r', derbi: 'derbi_r' };

    const DirVeh = {
      on: !/(?:^|[#&])legacycars(?:$|[#&])/.test(location.hash),
      img: {},
      atlas(k) {
        let im = this.img[k];
        const T = DIR_VEH_PACKS[k].tinte;
        if (!im && T) {      // variante de color: se tiñe una vez a partir del atlas original
          const o = this.atlas(T[0]); if (!o) return null;
          im = this.img[k] = document.createElement('canvas'); im.width = o.naturalWidth || o.width; im.height = o.naturalHeight || o.height;
          const g = im.getContext('2d'); g.filter = T[1]; g.drawImage(o, 0, 0); g.filter = 'none'; DIR_VEH_PACKS[k].vb = DIR_VEH_PACKS[T[0]].vb;
        }
        if (T) return im;
        if (!im) {
          im = this.img[k] = warmDecode(new Image()); im.decoding = 'async';
          im.onload = () => this.measure(k, im);
          im.src = DIR_VEH_PACKS[k].src;
        }
        return im.complete && im.naturalWidth && DIR_VEH_PACKS[k].vb ? im : null;
      },
      // Una sola vez por atlas: caja visible de cada vista (píxeles con alfa), para asentar el dibujo sobre la huella física.
      measure(k, im) {
        const P = DIR_VEH_PACKS[k], FW = P.fw || 160, FH = P.fh || 144;
        const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
        const cx = c.getContext('2d', { willReadFrequently: true }); cx.drawImage(im, 0, 0);
        let d = null; try { d = cx.getImageData(0, 0, c.width, c.height).data; } catch (e) {}
        P.vb = [];
        for (let i = 0; i < 8; i++) {
          const ox = (i & 3) * FW, oy = (i >> 2) * FH;
          let x0 = FW, y0 = FH, x1 = 0, y1 = 0;
          if (d) for (let y = 0; y < FH; y++) { const row = ((oy + y) * c.width + ox) * 4; for (let x = 0; x < FW; x++) if (d[row + x * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
          P.vb.push(x1 > x0 ? [x0, y0, x1 + 1, y1 + 1] : [0, 0, FW, P.py || 88]);
        }
      },
      // Vista con margen de giro: no cambia hasta pasar 6º del límite, para que no parpadee entre dos vistas.
      view(v) {
        const tau = Math.PI * 2, a = (((v.angle % tau) + tau) % tau) / tau * 8;
        let i = v._dv;
        if (i === undefined) i = Math.round(a) % 8;
        else { let d = a - i; d -= Math.round(d / 8) * 8; if (Math.abs(d) > 0.5 + 6 / 45) i = Math.round(a) % 8; }
        return (v._dv = i);
      },
      occupied(v) { return v === Game.player.inVehicle || !!v.isPoliceAI || (!!v.isCivilTraffic && !v.parked) || !!v.fctrl; },
      pick(v, spec) {
        const r = DIR_VEH_RIDDEN[v.specKey];
        if (r && v === Game.player.inVehicle && typeof CharArt !== 'undefined') {     // el protagonista que conduce, con su ropa
          const own = v.specKey + '_' + CharArt.crewIdOf(Game.player.charIdx);
          if (DIR_VEH_PACKS[own]) return own;
        }
        if (r && this.occupied(v)) return r;
        if (DIR_VEH_PARKED[v.specKey] && !this.occupied(v)) return DIR_VEH_PARKED[v.specKey];
        // patrulla de control parada: puertas abiertas
        if (v.sprite === 'patrulla_ctrl') return Math.hypot(v.vx || 0, v.vy || 0) < 25 ? 'patrulla_open' : 'zeta';
        if (v.sprite === spec.sprite) {
          const k = spec.dirPack || DIR_VEH_BY_KEY[v.specKey] || null, N = this.TINTES[k];
          if (!N) return k;
          if (v._tin === undefined) { let h = 0; const id = String(v.id); for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0; v._tin = h % (N.length + 1); }
          return v._tin ? k + '_t' + v._tin : k;
        }
        return DIR_VEH_BY_SPRITE[v.sprite] || null;   // pintura/sprite distinto: solo si hay arte para ese color
      },
      // Colores extra de los coches civiles (filtro de color sobre el mismo arte)
      TINTES: { seat127: ['hue-rotate(95deg) saturate(.7)', 'hue-rotate(195deg) saturate(.75)', 'saturate(.15) brightness(1.25)'], r4l: ['hue-rotate(150deg) saturate(.9)', 'saturate(.2) brightness(1.2)'],
        solara: ['hue-rotate(150deg)', 'hue-rotate(300deg) saturate(1.3)'], c2cv: ['hue-rotate(110deg) saturate(.7)', 'hue-rotate(220deg) saturate(.7)'] },
      // Abolladuras: copia de una vista con golpes, arañazos y hollín, solo dentro de la chapa. nivel 1 (<66 %) y 2 (<33 %)
      dan: new Map(),
      danado(k, i, niv, im, FW, FH, b) {
        const id = k + i + '_' + niv; let c = this.dan.get(id); if (c) return c;
        if (this.dan.size > 40) this.dan.delete(this.dan.keys().next().value);
        c = document.createElement('canvas'); c.width = FW; c.height = FH; const g = c.getContext('2d'); g.drawImage(im, (i & 3) * FW, (i >> 2) * FH, FW, FH, 0, 0, FW, FH);
        g.globalCompositeOperation = 'source-atop'; let s = i * 97 + 13; const rn = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, W = b[2] - b[0], H = b[3] - b[1];
        for (let n = 0; n < (niv > 1 ? 11 : 5); n++) {
          const x = b[0] + W * rn(), y = b[1] + H * (0.25 + 0.65 * rn()), r = 3 + rn() * (niv > 1 ? 9 : 6);
          g.fillStyle = 'rgba(12,10,10,.42)'; g.beginPath(); g.ellipse(x, y, r, r * 0.55, rn() * 3, 0, 7); g.fill(); g.strokeStyle = 'rgba(235,230,220,.4)'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y + 1, r, r * 0.55, 0, 0.3, 2.6); g.stroke();
          g.strokeStyle = n % 2 ? 'rgba(214,208,196,.6)' : 'rgba(80,38,16,.65)'; g.beginPath(); g.moveTo(x - r, y); g.lineTo(x + r * (1 + rn()), y + rn() * 6 - 3); g.stroke();
        }
        if (niv > 1) { const q = g.createLinearGradient(0, b[1], 0, b[3]); q.addColorStop(0, 'rgba(10,8,8,.12)'); q.addColorStop(1, 'rgba(10,8,8,.5)'); g.fillStyle = q; g.fillRect(0, 0, FW, FH); }
        this.dan.set(id, c); return c;
      },
      // Helicóptero policial (pack 22): cuerpo en 8 vistas sin girar el dibujo y rotor de 8 fases encima
      drawHeli(ctx, x, y, hd, t) {
        if (!this.on) return false;
        const H = this.img._heli || (this.img._heli = Object.assign(new Image(), { src: 'assets/vehicles/heli_policial_22.webp' }));
        const R = this.img._rotor || (this.img._rotor = Object.assign(new Image(), { src: 'assets/rotor/heli_rotor_8phase_22.webp' }));
        if (!H.complete || !H.naturalWidth || !R.complete || !R.naturalWidth) return false;
        const tau = Math.PI * 2, i = Math.round(((((hd % tau) + tau) % tau) / tau) * 8) % 8, s = 0.69;
        const RP = [[162.88, 50.8], [141.39, 53.36], [126.52, 52.32], [113.83, 53.09], [93.78, 50.8], [142.46, 51.31], [126.56, 49.49], [115.11, 51.31]];
        const ox = x - 128 * s, oy = y - 114 * s;
        ctx.drawImage(H, (i & 3) * 256, (i >> 2) * 192, 256, 192, ox, oy, 256 * s, 192 * s);
        const ph = Math.floor(t * 24) % 8, rx = ox + RP[i][0] * s, ry = oy + RP[i][1] * s;
        ctx.globalAlpha = 0.8; ctx.drawImage(R, (ph & 3) * 240, (ph >> 2) * 120, 240, 120, rx - 120 * s, ry - 60 * s, 240 * s, 120 * s); ctx.globalAlpha = 1;
        ctx.fillStyle = Math.floor(t * 4) % 2 ? '#ef4444' : '#450a0a'; ctx.beginPath(); ctx.arc(rx, ry + 4, 2.5, 0, tau); ctx.fill();
        return true;
      },
      // Escala de dibujo frente a los personajes: los coches medían poco más que una persona de alto.
      // Solo el dibujo y la sombra; la colisión (spec.w/h) no cambia para no atascarse en carriles y aceras.
      VK_CAR: 1.6, VK_BIG: 1.3, VK_MOTO: 1.25,
      vk(P) { return P.moto ? this.VK_MOTO : (P.fw || 160) >= 224 ? this.VK_BIG : this.VK_CAR; },
      // Devuelve true si ha dibujado el coche; false para que el motor use el render cenital de siempre.
      draw(ctx, v, braking, tick) {
        const spec = VEHICLES[v.specKey]; if (!this.on || !spec) return false;
        const k = this.pick(v, spec); if (!k) return false;
        const im = this.atlas(k); if (!im) return false;
        const P = DIR_VEH_PACKS[k], VK = this.vk(P), s = P.scale * VK, tau = Math.PI * 2;
        const FW = P.fw || 160, FH = P.fh || 144;
        const i = this.view(v), b = P.vb[i];
        const ca = Math.cos(v.angle), sa = Math.sin(v.angle);
        // El arte tiene cámara elevada: el suelo se ve aplastado en vertical (factor K, medido en las ruedas del 600).
        // La huella proyectada se centra en la posición física; el dibujo se apoya sobre ella y se centra en x.
        const K = 0.45, footY = (Math.abs(sa) * spec.w / 2 + Math.abs(ca) * spec.h / 2) * K * VK;
        const dx = Math.round(v.x - (b[0] + b[2]) / 2 * s), dy = Math.round(v.y + footY - b[3] * s);
        // sombra = huella proyectada (rectángulo girado y aplastado), justo bajo las ruedas
        ctx.save(); ctx.translate(v.x + 2, v.y + 2); ctx.scale(1, K); ctx.rotate(v.angle);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
        const alto = v.z || 0; if (alto) ctx.scale(1 - Math.min(0.3, alto / 260), 1 - Math.min(0.3, alto / 260));
        const sw = spec.w * 1.02 * VK, sh = spec.h * 1.05 * VK, r = Math.min(8, sh / 2.5);
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-sw / 2, -sh / 2, sw, sh, r) : ctx.rect(-sw / 2, -sh / 2, sw, sh); ctx.fill();
        ctx.restore();
        // entre vista y vista el dibujo gira un poco con el coche; balanceo, cabeceo y golpe de suspensión
        const vivo = v.fw !== undefined && !v.parked && (Math.abs(v.fw) > 4 || v.bl || v.ko || alto);
        const niv = v.hp < v.maxHp * 0.33 ? 2 : v.hp < v.maxHp * 0.66 ? 1 : 0, src = niv ? this.danado(k, i, niv, im, FW, FH, b) : im, qx = niv ? 0 : (i & 3) * FW, qy = niv ? 0 : (i >> 2) * FH;
        if (vivo) {
          let res = v.angle - i * Math.PI / 4; res = Math.atan2(Math.sin(res), Math.cos(res));
          const base = v.y + footY, bl = v.bl || 0, cab = v.cab || 0, su = v.susp || 0;
          ctx.save(); ctx.translate(v.x, base - alto); ctx.rotate(res * 0.38 + bl * Math.abs(ca) * 0.05 * Math.sign(ca) - cab * 0.035 * ca - (v.vz ? v.vz * 0.0011 * ca : 0));
          ctx.transform(1, 0, bl * sa * 0.16, 1 + su * 0.1 - cab * 0.02 * sa, 0, 0);
          ctx.drawImage(src, qx, qy, FW, FH, dx - v.x, dy - base, FW * s, FH * s); ctx.restore();
        } else ctx.drawImage(src, qx, qy, FW, FH, dx, dy, FW * s, FH * s);
        // luces de freno: solo cuando la trasera mira a cámara
        if (braking && !P.moto && Math.sin(v.angle) < 0.3) {
          const c = ca, sn = sa, L = spec.w * 0.42 * VK, W = spec.h * 0.32 * VK;
          const rx = v.x - c * L * 0.9, ry = v.y + footY - 10 * (s / 0.36) - alto;
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255, 40, 40, 0.8)';
          ctx.beginPath(); ctx.arc(rx - sn * W, ry, 3, 0, tau); ctx.arc(rx + sn * W, ry, 3, 0, tau); ctx.fill();
          ctx.fillStyle = 'rgba(255, 30, 20, 0.16)'; ctx.beginPath(); ctx.arc(rx, ry, 20, 0, tau); ctx.fill();
          ctx.restore();
        }
        if (v.sirenOn && !P.moto) {
          const bc = P.beacon ? P.beacon[i] : [(b[0] + b[2]) / 2, b[1] + 3], on = Math.floor(tick * 11) % 2 === 0;
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = on ? 'rgba(80, 160, 255, 0.9)' : 'rgba(80, 160, 255, 0.25)';
          ctx.beginPath(); ctx.arc(dx + bc[0] * s, dy + bc[1] * s, on ? 5 : 3, 0, tau); ctx.fill();
          ctx.restore();
        }
        return true;
      }
    };

    // Modelos nuevos con pack 2.5D. sprite = respaldo cenital si el atlas no carga.
    // w/h = huella física (colisiones), sacada del tamaño visible del arte a su escala.
    Object.assign(VEHICLES, {
      seat600:  { name: 'SEAT 600', sprite: 'dyane6', dirPack: 'seat600', w: 47, h: 26, accel: 200, maxSpeed: 275, turn: 3.0, grip: 0.86, driftGrip: 0.93, maxHp: 120, isGangCar: false, isCivilian: true, isPolice: false },
      seat127:  { name: 'SEAT 127', sprite: 'r5copa', dirPack: 'seat127', w: 50, h: 26, accel: 220, maxSpeed: 300, turn: 3.0, grip: 0.86, driftGrip: 0.93, maxHp: 135, isGangCar: false, isCivilian: true, isPolice: false },
      r4l:      { name: 'Renault 4L', sprite: 'dyane6', dirPack: 'r4l', w: 50, h: 26, accel: 205, maxSpeed: 285, turn: 2.8, grip: 0.85, driftGrip: 0.93, maxHp: 140, isGangCar: false, isCivilian: true, isPolice: false },
      c2cv:     { name: 'Citroën 2CV', sprite: 'dyane6', dirPack: 'c2cv', w: 51, h: 25, accel: 185, maxSpeed: 260, turn: 2.9, grip: 0.83, driftGrip: 0.92, maxHp: 115, isGangCar: false, isCivilian: true, isPolice: false },
      solara:   { name: 'Talbot Solara', sprite: 'familiar', dirPack: 'solara', w: 57, h: 27, accel: 230, maxSpeed: 320, turn: 2.7, grip: 0.87, driftGrip: 0.94, maxHp: 165, isGangCar: false, isCivilian: true, isPolice: false },
      seat131p: { name: 'SEAT 131 Patrulla', sprite: 'horizon_zeta', dirPack: 'seat131p', w: 56, h: 27, accel: 238, maxSpeed: 330, turn: 2.8, grip: 0.87, driftGrip: 0.94, maxHp: 180, isGangCar: false, isCivilian: false, isPolice: true },
      vespa:    { name: 'Vespa', sprite: 'vespino', dirPack: 'vespa', w: 33, h: 15, accel: 235, maxSpeed: 290, turn: 3.5, grip: 0.85, driftGrip: 0.91, maxHp: 85, isGangCar: false, isCivilian: true, isPolice: false },
      basura:   { name: 'Camión de la basura', sprite: 'lechera', dirPack: 'basura', w: 88, h: 32, accel: 140, maxSpeed: 215, turn: 1.6, grip: 0.9, driftGrip: 0.95, maxHp: 450, isGangCar: false, isCivilian: true, isPolice: false },
      limusina: { name: 'Limusina', sprite: 'seat1430_red', dirPack: 'limo', w: 78, h: 30, accel: 215, maxSpeed: 300, turn: 2.2, grip: 0.88, driftGrip: 0.94, maxHp: 220, isGangCar: false, isCivilian: true, isPolice: false },
      mobylette:{ name: 'Mobylette', sprite: 'vespino', dirPack: 'mobylette', w: 34, h: 14, accel: 225, maxSpeed: 270, turn: 3.6, grip: 0.85, driftGrip: 0.91, maxHp: 80, isGangCar: false, isCivilian: true, isPolice: false }
    });
    for (const k in DirVeh.TINTES) DirVeh.TINTES[k].forEach((f, i) => { DIR_VEH_PACKS[k + '_t' + (i + 1)] = Object.assign({}, DIR_VEH_PACKS[k], { tinte: [k, f] }); });
