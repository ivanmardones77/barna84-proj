    /* ===== CIUDAD 2.5D - PRUEBA EN UNA CALLE (pack artístico 05) =====
       Solo con #ciudad25d en la dirección. Calle de prueba: fila central (Farmacia de Guardia, Caja de Ahorros,
       Bar El Chato, Farmacia Paralelo) y su acera sur.
       - Colisiones, puertas y misiones no cambian: el rectángulo del edificio sigue mandando.
       - Cada manzana: dos fincas al fondo + la fachada de su tipo delante, centrada en la puerta.
       - Capas: lo que cae dentro de la manzana se pinta antes que coches y peatones (drawInside); lo que sobresale
         por arriba se pinta después (drawOverhang), así tapa lo que pasa por detrás del edificio.
       - Cada imagen se descarga la primera vez que hace falta; si no está, se dibuja el tejado de siempre. */
    const City25 = {
      on: true,   // la ciudad 2.5D es ya la versión normal del juego (antes solo con #ciudad25d)
      base: 'assets/city2p5d/',
      img: {},
      // fachada de comercio por tipo de edificio
      shopByType: { pharmacy: 'storefronts/farmacia', bank: 'storefronts/caixa', corrupt_bar: 'storefronts/bar', bar: 'storefronts/bar', market: 'storefronts/colmado', safehouse: 'storefronts/taller', tienda: 'storefronts/recambios' },
      fincas: ['buildings/vivienda_clasica', 'buildings/vivienda_balcones', 'buildings/vivienda_esquina', 'buildings/vivienda_tribunas', 'buildings/vivienda_ladrillo',
               '../residential2p5d/fincas/p21_finca_balcones', '../residential2p5d/fincas/p21_bloque_ladrillo'],   // + pack 21 (reescaladas a la altura de las del pack 05)
      testIds: { farmacia_1: 1, banco_central: 1, bar_chato: 1, farmacia_2: 1, farmacia_raval: 1, piso_franco: 1, encants: 1 },
      shopById: { encants: 'storefronts/videoclub' },
      SHOP2: ['storefronts/carniceria', 'storefronts/panaderia', 'storefronts/tabacs', 'storefronts/colmado', 'storefronts/recambios', 'storefronts/panaderia', 'storefronts/tabacs'],   // segundo local de cada manzana compuesta   // Els Encants: compraventa de vídeos y casetes
      // pack 07: edificios completos para manzanas concretas (una sola pieza, escalada al ancho de la manzana)
      landmarks: { estacion: 'landmarks/m07_estacio_franca', bloques_besos: 'neighborhoods/m07_la_mina',
                   // pack 07 reubicado: Bellvitge en su farmacia, el Poblenou en El Trastero, el equipamiento histórico en el Banco Industrial
                   farmacia_sur: 'neighborhoods/m07_bellvitge', trastero: 'neighborhoods/m07_poblenou_industrial', banco_sur: 'neighborhoods/m07_equipamiento_historico',
                   // pack 05: el mercado
                   mercat_sud: 'buildings/mercat', esglesia: 'buildings/iglesia', escola: 'buildings/escola', fabrica_textil: 'buildings/fabrica_textil',
                   // pack 16: edificios con su nombre pintado
                   pension: 'buildings/m16_pension', empenos: 'buildings/m16_empenos', desguace: 'buildings/m16_desguace', lonja: 'buildings/m16_lonja',
                   nave_contrabando: 'buildings/m16_nave_contrabando', aduana: 'buildings/m16_aduana',
                   // pack 17: Tibidabo, litoral y monumentos
                   rival_club: 'buildings/m17_rival_club', cine_avenida: 'buildings/m17_cine_avenida', sagrat_cor: 'buildings/m17_sagrat_cor',
                   parc_tibidabo: 'buildings/m17_parc_tibidabo', mirador: 'buildings/m17_mirador',
                   sagrada_familia: 'buildings/m17_sagrada_familia_1984', monumento_colon: 'buildings/m17_monumento_colon',
                   // pack 20: franja industrial del norte (Besòs)
                   // pack 21: viviendas de la franja oeste
                   casa_patio: '../residential2p5d/buildings/p21_casa_patio', garajes: '../residential2p5d/buildings/p21_garajes', casa_abandonada: '../residential2p5d/buildings/p21_casa_abandonada', bloque_hormigon: '../residential2p5d/buildings/p21_bloque_hormigon',
                   mina_ladrillo: '../residential2p5d/buildings/p21_bloque_ladrillo', mina_balcones: '../residential2p5d/buildings/p21_finca_balcones', mina_ladrillo2: '../residential2p5d/buildings/p21_bloque_ladrillo', mina_balcones2: '../residential2p5d/buildings/p21_finca_balcones',
                   fabrica_besos: '../industrial2p5d/buildings/p20_fabrica_sierra', magatzem: '../industrial2p5d/buildings/p20_almacen_chapa', subestacio: '../industrial2p5d/props/p20_subestacion',
                   // edificios nuevos de la columna este
                   casa_cupula: 'neighborhoods/m07_finca_modernista_cupula', teatre_apolo: 'neighborhoods/m07_parallel_apolo',
                   finca_eixample: 'neighborhoods/m07_eixample', mercat_boqueria: 'landmarks/m07_boqueria', carrer_call: 'neighborhoods/m07_ciutat_vella',
                   // pack 08: comercios
                   billares: 's8/shops/billares', recreativos: 's8/shops/recreativos', comisaria: 's8/shops/comisaria',
                   discoteca_nova: 's8/shops/discoteca', bar_port: 's8/shops/bar_terraza',
                   // chiringuitos de la Barceloneta
                   chiri_1: 'buildings/m17_chiri_1', chiri_2: 'buildings/m17_chiri_2', chiri_3: 'buildings/m17_chiri_3' },
      // mobiliario y árboles de la acera sur de la calle de prueba: [asset, x, y de suelo, escala]
      street: [],
      im(k) {
        let i = this.img[k];
        if (!i) { i = this.img[k] = warmDecode(new Image()); i.decoding = 'async'; i.src = (k.indexOf('s8/') === 0 ? 'assets/street08/' + k.slice(3) : this.base + k) + '.webp'; }
        return i.complete && i.naturalWidth ? i : null;
      },
      // Zona de la calle de prueba (manzanas + aceras) y calzadas verticales que la cruzan
      Z: { x0: 288, x1: 2112, y0: 672, y1: 1056 },
      roadCols: [2, 7, 12, 17, 22],
      zone(x, y) { const Z = this.Z; return x > Z.x0 && x < Z.x1 && y > Z.y0 - 30 && y < Z.y1 + 20; },
      // ¿cabe un objeto de ancho w centrado en x sin pisar la calzada (con 6 px de margen)?
      fits(x, w) { const h = w / 2 + 6; return x - h > this.Z.x0 && x + h < this.Z.x1 && this.roadCols.every(c => x + h < c * 96 || x - h > c * 96 + 96); },
      place(x, w, dir) { for (let i = 0; i < 40; i++) { const t = x + (dir || 1) * i * 6; if (this.fits(t, w)) return t; } return null; },
      init() {
        if (!this.on) return;
        const S = [], doors = [470, 960, 1440, 1910], lamps = [];
        this.roadCols.forEach(c => { lamps.push(c * 96 - 26, c * 96 + 96 + 26); });
        const near = (x, list, d) => list.some(v => Math.abs(v - x) < d);
        const add = (k, x, y, sc, w, dir) => { const px = this.place(x, w, dir); if (px !== null && !S.some(o => Math.abs(o[1] - px) < (w + o[4]) / 2 + 4 && Math.abs(o[2] - y) < 30)) S.push([k, px, y, sc, w]); };
        // árboles en el bordillo (alcorque a 8 px de la calzada), lejos de puertas y farolas
        for (let x = 330; x < 2090; x += 80) {
          if (near(x, doors, 56) || near(x, lamps, 44)) continue;
          add(((x / 80) | 0) % 2 ? 'vegetation/naranjo' : 'vegetation/arbol_frondoso', x, 1046, 0.5, 60);
        }
        // mobiliario junto a la fachada (no en la calzada ni delante de las puertas)
        // huecos reservados: objetos del juego que ya están en esta acera (cabina de encargo, contenedores,
        // banco para sentarse, músico, boca de metro) para que nada se monte encima
        [[1100, 985, 44], [600, 995, 44], [1560, 995, 44], [1574, 1045, 56], [1266, 1010, 30], [1274, 1030, 40]]
          .forEach(([bx, by, w]) => S.push(['', bx, by, 0, w]));
        add('props/quiosco_prensa', 1985, 1004, 0.5, 74, -1);
        add('props/buzon', 540, 1000, 0.36, 22, -1);
        add('props/papelera', 1030, 1022, 0.4, 16, -1);
        add('props/marquesina', 830, 1022, 0.46, 64, 1);
        add('props/banco_madera', 1345, 1005, 0.42, 36, 1);
        add('props/papelera', 1700 - 60, 1022, 0.4, 16, -1);
        for (let i = S.length - 1; i >= 0; i--) if (!S[i][0]) S.splice(i, 1);
        S.sort((a, b) => a[2] - b[2]);
        this.street = S;
      },
      // edificios nuevos sin tejado antiguo: siempre en 2.5D, también sin #ciudad25d
      always: { casa_cupula: 1, teatre_apolo: 1, finca_eixample: 1, mercat_boqueria: 1, carrer_call: 1, discoteca_nova: 1, bar_port: 1, sagrada_familia: 1, monumento_colon: 1, fabrica_besos: 1, magatzem: 1, subestacio: 1, esglesia: 1, escola: 1, fabrica_textil: 1, casa_patio: 1, garajes: 1, casa_abandonada: 1, bloque_hormigon: 1, mina_ladrillo: 1, mina_balcones: 1, mina_ladrillo2: 1, mina_balcones2: 1 },
      active(b) { return this.always[b.id] === 1 || (this.on && (this.testIds[b.id] === 1 || !!this.landmarks[b.id])); },
      hidesOld(b) { return this.active(b); },
      // Composición de la manzana (se calcula una vez). Una sola escala para todas las piezas, para que el píxel case.
      // Fila de fondo y fila de calle con fincas solapadas; el comercio delante de la finca de la puerta.
      layout(b) {
        if (b._c25) return b._c25;
        const K = this.keys(b), f = K, shop = K[4];
        if (this.landmarks[b.id]) {
          // ancho visible = 96% de la manzana; la plataforma del dibujo apoya en el borde de la acera
          const im = this.img[K[0]], vw = im.naturalWidth - 16, vh = im.naturalHeight - 16, S = Math.min(b.w * 0.96 / vw, (b.h + 80) / vh);
          return (b._c25 = [[K[0], b.x + b.w / 2, b.y + b.h + 4 * S, S]]);
        }
        const iw = k => this.img[k].naturalWidth;
        // escala para que dos fincas de la fila de calle cubran el ancho con algo de solape
        const S = Math.max(0.62, Math.min(0.78, (b.w + 24) / (iw(f[2]) + iw(f[3]))));
        const dx = b.doorX !== null && b.doorX !== undefined ? b.doorX : b.x + b.w / 2;
        const L = [
          [f[0], b.x + b.w * 0.27, b.y + b.h * 0.5, S],
          [f[1], b.x + b.w * 0.73, b.y + b.h * 0.5, S],
          [f[2], b.x + iw(f[2]) * S / 2 - 6, b.y + b.h, S],
          [f[3], b.x + b.w - iw(f[3]) * S / 2 + 6, b.y + b.h, S],
          [shop, dx, b.y + b.h + 3, S]
        ];
        const k2 = K[5]; if (k2) { const lx = b.x + iw(f[2]) * S / 2 - 6, rx = b.x + b.w - iw(f[3]) * S / 2 + 6; L.splice(4, 0, [k2, Math.abs(dx - lx) > Math.abs(dx - rx) ? lx : rx, b.y + b.h + 3, S]); }
        return (b._c25 = L);
      },
      // la composición usa el tamaño real de las imágenes: se calcula cuando todas han cargado
      keys(b) {
        if (b._c25k) return b._c25k;
        if (this.landmarks[b.id]) return (b._c25k = [this.landmarks[b.id]]);
        const idx = Object.keys(this.testIds).indexOf(b.id), F = this.fincas, n = F.length;
        return (b._c25k = [F[(idx * 2) % n], F[(idx * 2 + 1) % n], F[(idx * 2 + 2) % n], F[(idx * 2 + 3) % n], this.shopById[b.id] || this.shopByType[b.type] || 'storefronts/colmado', this.SHOP2[idx % this.SHOP2.length]]);
      },
      ready(b) { if (b._c25) return true; const K = this.keys(b); for (let i = 0; i < K.length; i++) if (!this.im(K[i])) return false; this.layout(b); return true; },
      // Dibuja cada pieza apoyada en su punto de suelo (x centrado, y = base), recortada por encima o por debajo de clipY
      drawPieces(ctx, b, above) {
        const L = this.layout(b);
        ctx.save(); ctx.beginPath();
        if (above) ctx.rect(b.x - 80, b.y - 500, b.w + 160, 500); else ctx.rect(b.x - 80, b.y, b.w + 160, b.h + 30);
        ctx.clip();
        for (let i = 0; i < L.length; i++) {
          const [k, gx, gy, s] = L[i], im = this.im(k), w = im.naturalWidth * s, h = im.naturalHeight * s;
          ctx.drawImage(im, Math.round(gx - w / 2), Math.round(gy - h), Math.round(w), Math.round(h));
        }
        ctx.restore();
      },

      /* ---------- Pack 08: suelos, bordillos y marcas (horneados en los bloques de suelo del motor) ---------- */
      G8: ['ground/asfalto', 'ground/asfalto_gastado', 'ground/panot_flor', 'ground/panot_hex', 'ground/adoquin_raval', 'ground/hormigon', 'ground/losa_piedra', 'ground/tierra',
           'curbs/bordillo_n', 'curbs/bordillo_e', 'curbs/bordillo_s', 'curbs/bordillo_w', 'curbs/bordillo_ne', 'curbs/bordillo_se', 'curbs/bordillo_sw', 'curbs/bordillo_nw',
           'markings/paso_cebra', 'markings/linea_stop', 'markings/linea_discontinua', 'markings/flecha_recta', 'markings/flecha_giro', 'markings/cuadricula_amarilla', 'markings/plaza_aparcamiento'],
      t8: {},
      // 1 cuando el modo está activo y el pack 08 ha cargado entero (el motor rehornea el suelo al cambiar)
      groundSig() {
        if (!this.on) return 0;
        let ok = 1; for (let i = 0; i < this.G8.length; i++) if (!this.im('s8/' + this.G8[i])) ok = 0;
        return ok && this.railsReady() ? 2 : ok;
      },
      tex(k) {   // suelo 192 px -> loseta de 96 (una vez)
        let c = this.t8[k]; if (c) return c;
        const im = this.im('s8/ground/' + k); c = document.createElement('canvas'); c.width = c.height = 96;
        const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, 96, 96); return (this.t8[k] = c);
      },
      // barrio por fila: Besòs, Centro, Bellvitge, Raval, Port
      district(r) { return r <= 8 ? 0 : r <= 16 ? 1 : r <= 26 ? 2 : r <= 31 ? 3 : 4; },
      stationLot(G, c, r) { return G.vacantLots.find(l => c >= l.tx && c < l.tx + l.tw && r >= l.ty && r < l.ty + l.th && G.stations.some(st => st.x >= l.tx * 96 && st.x < (l.tx + l.tw) * 96 && st.y >= l.ty * 96 && st.y < (l.ty + l.th) * 96)); },
      // loseta del suelo para el horneado; null = la de siempre
      groundTile(G, c, r, kind) {
        if (!this.groundSig()) return null;
        const d = this.district(r);
        if (kind === 'road' || kind === 'cross') return this.tex(d === 3 ? 'adoquin_raval' : (d === 2 || d === 4) ? 'asfalto_gastado' : 'asfalto');
        if (kind === 'lot') {
          if (this.stationLot(G, c, r)) return this.tex('asfalto');
          if (c >= 3 && c <= 6 && r >= 12 && r <= 15) return (r <= 13 ? this.tex21('patio_baldosa', c, r) : this.tex21('descampado', c, r)) || this.tex20('solar', c, r) || this.tex('tierra');
          return this.tex20('solar', c, r) || this.tex('tierra');
        }
        if (d === 4) return this.tex20('hormigon', c, r) || this.tex('hormigon');
        return this.tex(['panot_flor', 'panot_hex', 'panot_flor', 'losa_piedra', 'hormigon'][d]);
      },
      // ===== Detalle del suelo (se hornea dentro del bloque: coste cero por fotograma) =====
      // Rompe la repetición de la loseta de 96: manchas de tono a gran escala, rodadas de los coches, parches de asfalto,
      // grietas, manchas de aceite, alcantarillas y suciedad en las aceras. Todo es determinista por casilla (sin parpadeos al rehornear).
      // Con #sindetalle en la dirección se desactiva para comparar.
      _blob: null,
      blobs() {
        if (this._blob) return this._blob;
        const mk = (rgb) => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
          g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(0.55, `rgba(${rgb},0.45)`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; };
        return (this._blob = { dark: mk('0,0,0'), light: mk('255,244,225'), oil: mk('14,12,10'), warm: mk('120,84,48') });
      },
      // Variación de tono a gran escala: una textura periódica de ruido suave (se genera una vez) que se pinta con UN
      // fillRect por bloque, ancladas al mundo, así no se ve el borde entre bloques ni se repite el mosaico de 96.
      _noise: null,
      noise() {
        if (this._noise) return this._noise;
        const mk = (n, amp, seed, freqs) => {
          const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n), d = im.data;
          const ph = freqs.map((_, i) => [Math.sin(seed * 12.9898 + i * 78.233) * 6.28, Math.sin(seed * 39.346 + i * 11.135) * 6.28]);
          for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
            let v = 0; freqs.forEach(([fx, fy, w], k) => { v += w * Math.sin(6.28318 * (fx * i + fy * j) / n + ph[k][0]) * Math.cos(6.28318 * (fy * i - fx * j) / n + ph[k][1]); });
            v = Math.max(-1, Math.min(1, v * 1.6)); const o = (j * n + i) * 4;
            if (v > 0) { d[o] = 255; d[o + 1] = 244; d[o + 2] = 225; d[o + 3] = v * amp[0] * 255; } else { d[o] = 0; d[o + 1] = 0; d[o + 2] = 0; d[o + 3] = -v * amp[1] * 255; }
          }
          x.putImageData(im, 0, 0); return c;
        };
        return (this._noise = { big: mk(128, [0.15, 0.24], 1.3, [[1, 0, 1], [0, 1, 0.8], [1, 1, 0.7], [2, 1, 0.45], [1, 2, 0.4], [4, 3, 0.35], [3, 5, 0.3], [6, 2, 0.2]]) });
      },
      bakeDetail(g, G, ox, oy, size) {
        if (location.hash.indexOf('sindetalle') >= 0) return;
        const K = 96, RC = G.roadTileCols, RR = G.roadTileRows, B = this.blobs();
        const c0 = Math.max(0, Math.floor(ox / K) - 1), c1 = Math.min(26, Math.floor((ox + size) / K) + 1), r0 = Math.max(0, Math.floor(oy / K) - 1), r1 = Math.min(39, Math.floor((oy + size) / K) + 1);
        const blob = (im, x, y, r, a) => { g.globalAlpha = a; g.drawImage(im, x - r, y - r, r * 2, r * 2); };
        const crack = (rnd, x, y, len, dark) => {
          let px = x, py = y, a = rnd() * 6.283; const pts = [[px, py]];
          for (let i = 0; i < 5; i++) { a += (rnd() - 0.5) * 1.3; px += Math.cos(a) * len / 5; py += Math.sin(a) * len / 5; pts.push([px, py]); }
          g.lineWidth = 1; g.strokeStyle = `rgba(18,16,14,${dark})`; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke();
          g.strokeStyle = 'rgba(255,240,220,0.07)'; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1] + 1) : g.moveTo(q[0], q[1] + 1)); g.stroke();
        };
        g.save();
        { const N = this.noise(), pat = (cv, sc) => { const p = g.createPattern(cv, 'repeat'); if (p.setTransform) p.setTransform(new DOMMatrix().scale(sc)); return p; };
          this._np = this._np || pat(N.big, 16);                                                  // 128 px × 16 = 2048 u de periodo
          g.fillStyle = this._np; g.fillRect(ox, oy, size, size); }
        for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
          let h = (c * 73856093) ^ (r * 19349663) ^ 0x5bd1e995; const rnd = () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
          const x = c * K, y = r * K, colR = RC.includes(c), rowR = RR.includes(r), road = colR || rowR, d = this.district(r);
          const lot = !road && G.vacantLots.some(l => c >= l.tx && c < l.tx + l.tw && r >= l.ty && r < l.ty + l.th);
          if (road) {
            const cross = colR && rowR, cob = d === 3;
            if (!cross) {                                                     // rodadas: dos bandas más oscuras por sentido de marcha
              g.fillStyle = '#000';
              if (colR) for (const bx of [x + 20, x + 28, x + 62, x + 70]) { g.globalAlpha = 0.06; g.fillRect(bx - 5, y, 10, K); g.globalAlpha = 0.05; g.fillRect(bx - 2, y, 4, K); }
              else for (const by of [y + 20, y + 28, y + 62, y + 70]) { g.globalAlpha = 0.06; g.fillRect(x, by - 5, K, 10); g.globalAlpha = 0.05; g.fillRect(x, by - 2, K, 4); }
            }
            if (!cross) {                                                     // cuneta: franja sucia junto a la acera
              g.fillStyle = '#0a0806';
              if (colR) { g.globalAlpha = 0.12; g.fillRect(x, y, 7, K); g.fillRect(x + K - 7, y, 7, K); g.globalAlpha = 0.07; g.fillRect(x + 7, y, 6, K); g.fillRect(x + K - 13, y, 6, K); }
              else { g.globalAlpha = 0.12; g.fillRect(x, y, K, 7); g.fillRect(x, y + K - 7, K, 7); g.globalAlpha = 0.07; g.fillRect(x, y + 7, K, 6); g.fillRect(x, y + K - 13, K, 6); }
            }
            const px = x + 10 + rnd() * 76, py = y + 10 + rnd() * 76;
            if (rnd() < 0.28) { const rr = 5 + rnd() * 7; g.save(); g.translate(px, py); g.scale(1, 0.7); blob(B.oil, 0, 0, rr * 1.4, 0.3 + rnd() * 0.2); g.restore(); }   // aceite
            if (!cob) {
              if (rnd() < 0.38) { g.globalAlpha = 1; crack(rnd, x + rnd() * K, y + rnd() * K, 26 + rnd() * 46, 0.5 + rnd() * 0.2); }
              if (rnd() < 0.18) {                                              // parche de asfalto
                const pw = 18 + rnd() * 20, ph = 12 + rnd() * 14, qx = x + 14 + rnd() * (K - pw - 28), qy = y + 14 + rnd() * (K - ph - 28);
                g.globalAlpha = 0.16; g.fillStyle = rnd() < 0.5 ? '#000' : '#6b6560'; g.fillRect(qx, qy, pw, ph);
                g.globalAlpha = 0.25; g.strokeStyle = '#0c0a09'; g.lineWidth = 1; g.strokeRect(qx + 0.5, qy + 0.5, pw - 1, ph - 1);
              }
              if (!cross && rnd() < 0.1) {                                    // alcantarilla
                const mx = colR ? x + 47 + (rnd() < 0.5 ? -22 : 22) : x + 24 + rnd() * 48, my = colR ? y + 24 + rnd() * 48 : y + 47 + (rnd() < 0.5 ? -22 : 22);
                g.globalAlpha = 0.65; g.fillStyle = '#2a2724'; g.beginPath(); g.arc(mx, my, 7, 0, 7); g.fill();
                g.globalAlpha = 0.5; g.strokeStyle = '#8a8378'; g.lineWidth = 1; g.beginPath(); g.arc(mx, my, 7, 0, 7); g.stroke();
                g.globalAlpha = 0.35; g.beginPath(); g.moveTo(mx - 5, my); g.lineTo(mx + 5, my); g.moveTo(mx, my - 5); g.lineTo(mx, my + 5); g.moveTo(mx - 3.5, my - 3.5); g.lineTo(mx + 3.5, my + 3.5); g.moveTo(mx - 3.5, my + 3.5); g.lineTo(mx + 3.5, my - 3.5); g.stroke();
              }
            }
          } else {
            if (rnd() < 0.3) { g.globalAlpha = 1; crack(rnd, x + rnd() * K, y + rnd() * K, 14 + rnd() * 30, 0.42); }
            if (!lot && rnd() < 0.45) { g.fillStyle = '#1b1814'; for (let i = 0, n = 3 + (rnd() * 6 | 0); i < n; i++) { g.globalAlpha = 0.18 + rnd() * 0.2; g.beginPath(); g.arc(x + rnd() * K, y + rnd() * K, 0.9 + rnd() * 1.2, 0, 7); g.fill(); } }   // chicles y manchas
            if (lot && rnd() < 0.5) blob(B.warm, x + rnd() * K, y + rnd() * K, 14 + rnd() * 22, 0.08 + rnd() * 0.08);                          // tierra removida
            if (!lot && rnd() < 0.12) blob(B.oil, x + rnd() * K, y + rnd() * K, 5 + rnd() * 5, 0.28);                                           // mancha en la acera
          }
        }
        g.restore();
      },
      // marcas y bordillos de un bloque de suelo ya horneado (coordenadas del bloque: ox, oy)
      // part: 0 = todo · 1 = solo detalle del suelo · 2 = solo marcas, bordillos y carriles (así se puede hornear en varios fotogramas)
      bakeChunk(g, G, ox, oy, size, part) {
        if (!this.groundSig()) return;
        const K = 96, RC = G.roadTileCols, RR = G.roadTileRows, I = k => this.im('s8/' + k);
        const c0 = Math.floor(ox / K) - 1, c1 = Math.floor((ox + size) / K) + 1, r0 = Math.floor(oy / K) - 1, r1 = Math.floor((oy + size) / K) + 1;
        const isRoad = (c, r) => RC.includes(c) || RR.includes(r);
        const inMap = (c, r) => c >= 0 && c <= 26 && r >= 0 && r <= 39;
        g.save(); g.translate(-ox, -oy);
        if (part !== 2) this.bakeDetail(g, G, ox, oy, size);
        if (part === 1) { g.restore(); return; }
        const put = (k, sx, sy, sw, sh, x, y, w, h, rot) => {
          const im = I(k); if (!rot) { g.drawImage(im, sx, sy, sw, sh, x, y, w, h); return; }
          g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(rot); g.drawImage(im, sx, sy, sw, sh, -h / 2, -w / 2, h, w); g.restore();
        };
        const putC = (k, sx, sy, sw, sh, cx, cy, w, h, rot) => { const im = I(k); g.save(); g.translate(cx, cy); g.rotate(rot || 0); g.drawImage(im, sx, sy, sw, sh, -w / 2, -h / 2, w, h); g.restore(); };
        for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
          if (!inMap(c, r)) continue;
          const x = c * K, y = r * K, colR = RC.includes(c), rowR = RR.includes(r);
          if (!colR && !rowR) {
            // bordillos en la acera junto a la calzada (esquinas cuando hay calzada en dos lados contiguos)
            const N = r > 0 && isRoad(c, r - 1), S = r < 39 && isRoad(c, r + 1), W = c > 0 && isRoad(c - 1, r), E = c < 26 && isRoad(c + 1, r);
            if (N && E) put('curbs/bordillo_ne', 0, 0, 192, 192, x, y, K, K); else if (N && W) put('curbs/bordillo_nw', 0, 0, 192, 192, x, y, K, K); else if (N) put('curbs/bordillo_n', 0, 0, 192, 192, x, y, K, K);
            if (S && E) put('curbs/bordillo_se', 0, 0, 192, 192, x, y, K, K); else if (S && W) put('curbs/bordillo_sw', 0, 0, 192, 192, x, y, K, K); else if (S) put('curbs/bordillo_s', 0, 0, 192, 192, x, y, K, K);
            if (E && !N && !S) put('curbs/bordillo_e', 0, 0, 192, 192, x, y, K, K);
            if (W && !N && !S) put('curbs/bordillo_w', 0, 0, 192, 192, x, y, K, K);
            // plazas de párking en la fila superior de los solares con gasolinera
            const lot = G.vacantLots.find(l => c >= l.tx && c < l.tx + l.tw && r === l.ty);
            if (lot && this.stationLot(G, c, r)) { const pk = this.im21('markings/p21_parking_fila_eo'); if (pk) { if ((c - lot.tx) % 2 === 0) g.drawImage(pk, x, y - 48, 192, 192); } else put('markings/plaza_aparcamiento', 26, 26, 141, 141, x + 13, y + 13, 70, 70); }
            continue;
          }
          // cara del bordillo vista por la cámara (acera al norte de la calzada)
          if (r > 0 && !isRoad(c, r - 1)) { g.fillStyle = '#6f685e'; g.fillRect(x, y, K, 3); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x, y + 3, K, 3); }
          if (colR && rowR) {
            if (r === 16) put('markings/cuadricula_amarilla', 15, 15, 162, 162, x + 6, y + 6, 84, 84);
            // pasos de cebra (franjas en el sentido de la marcha) y líneas de detención, como el motor
            put('markings/paso_cebra', 13, 48, 174, 96, x + 4, y - 24, 88, 23);
            put('markings/paso_cebra', 13, 48, 174, 96, x + 4, y + K + 1, 88, 23);
            put('markings/paso_cebra', 13, 48, 174, 96, x - 24, y + 4, 23, 88, Math.PI / 2);
            put('markings/paso_cebra', 13, 48, 174, 96, x + K + 1, y + 4, 23, 88, Math.PI / 2);
            put('markings/linea_stop', 9, 130, 174, 8, x - 29, y + 50, 4, 44, Math.PI / 2);
            put('markings/linea_stop', 9, 130, 174, 8, x + K + 25, y + 2, 4, 44, Math.PI / 2);
            put('markings/linea_stop', 9, 130, 174, 8, x + 2, y - 29, 44, 4);
            put('markings/linea_stop', 9, 130, 174, 8, x + 50, y + K + 25, 44, 4);
            continue;
          }
          // línea discontinua central
          if (colR) put('markings/linea_discontinua', 93, 48, 6, 96, x + 47, y + 24, 3, 48);
          else put('markings/linea_discontinua', 93, 48, 6, 96, x + 24, y + 47, 48, 3, Math.PI / 2);
        }
        // flechas: sentido único (recta, centrada) y giro antes de cada cruce en las calles de doble sentido
        const ow = [], OC = G.oneWayCols, OR = G.oneWayRows;
        for (const c in OC) for (let y = 96; y < 3840; y += 192) if (!RR.some(r => Math.abs(y - (r * K + 48)) < 78)) ow.push([+c * K + 48, y, OC[c]]);
        for (const r in OR) for (let x = 96; x < 2592; x += 192) if (!RC.some(c => Math.abs(x - (c * K + 48)) < 78)) ow.push([x, +r * K + 48, OR[r]]);
        ow.forEach(([x, y, a]) => { if (x > ox - 60 && x < ox + size + 60 && y > oy - 60 && y < oy + size + 60) putC('markings/flecha_recta', 72, 30, 49, 129, x, y, 16, 42, a + Math.PI / 2); });
        RC.forEach(c => { if (OC[c] !== undefined) return; RR.forEach(r => {
          putC('markings/flecha_giro', 82, 52, 64, 108, c * K + 24, r * K - 72, 22, 38, Math.PI);
          putC('markings/flecha_giro', 82, 52, 64, 108, c * K + 72, r * K + K + 72, 22, 38, 0); }); });
        RR.forEach(r => { if (OR[r] !== undefined) return; RC.forEach(c => {
          putC('markings/flecha_giro', 82, 52, 64, 108, c * K - 72, r * K + 72, 22, 38, Math.PI / 2);
          putC('markings/flecha_giro', 82, 52, 64, 108, c * K + K + 72, r * K + 24, 22, 38, -Math.PI / 2); }); });
        this.bakeRails(g, ox, oy, size);
        g.restore();
      },
      // ===== Pack 20: industria. Suelos de 256 unidades (se reparten en losetas de 96 sin cortar el dibujo) =====
      im20(k) {
        let i = this.img['_20' + k];
        if (!i) { i = this.img['_20' + k] = warmDecode(new Image()); i.decoding = 'async'; i.src = 'assets/industrial2p5d/' + k + '.webp'; }
        return i.complete && i.naturalWidth ? i : null;
      },
      t20: {},
      tex20(k, c, r) {
        if (!this.groundSig()) return null;
        const im = this.im20('materials/p20_' + k); if (!im) return null;
        let set = this.t20[k];
        if (!set) {                    // 256 -> 288 (3x3 losetas de 96), una vez
          set = this.t20[k] = []; const big = document.createElement('canvas'); big.width = big.height = 288; big.getContext('2d').drawImage(im, 0, 0, 288, 288);
          for (let j = 0; j < 9; j++) { const t = document.createElement('canvas'); t.width = t.height = 96; t.getContext('2d').drawImage(big, (j % 3) * 96, ((j / 3) | 0) * 96, 96, 96, 0, 0, 96, 96); set.push(t); }
        }
        return set[(((r % 3) + 3) % 3) * 3 + (((c % 3) + 3) % 3)];
      },
      // vía de las grúas a lo largo del muelle (y≈3790) y un apartadero norte-sur junto a Colón; balasto de grava debajo
      RAIL_Y: 3790, RAIL_X: 2560,
      bakeRails(g, ox, oy, size) {
        const ve = this.im20('rails/p20_via_este_oeste'), vn = this.im20('rails/p20_via_norte_sur'), gr = this.im20('materials/p20_grava');
        if (!ve || !vn || !gr) return;
        const Y = this.RAIL_Y, X = this.RAIL_X;
        if (oy < Y + 60 && oy + size > Y - 60) {
          g.save(); g.beginPath(); g.rect(0, Y - 40, 26 * 96 + 96, 80); g.clip(); g.fillStyle = g.createPattern(gr, 'repeat'); g.fillRect(Math.max(0, ox), Y - 40, size, 80); g.restore();
          for (let x = Math.floor(ox / 192) * 192; x < ox + size; x += 192) g.drawImage(ve, x, Y - 96, 192, 192);
        }
        if (ox < X + 60 && ox + size > X - 60 && oy + size > 3552) {
          g.save(); g.beginPath(); g.rect(X - 40, 3552, 80, Y - 40 - 3552); g.clip(); g.fillStyle = g.createPattern(gr, 'repeat'); g.fillRect(X - 40, 3552, 80, Y - 3552); 
          for (let y = 3552 - 64; y < Y - 40; y += 192) g.drawImage(vn, X - 96, y, 192, 192);
          g.restore();
        }
      },
      im21(k) {
        let i = this.img['_21' + k];
        if (!i) { i = this.img['_21' + k] = warmDecode(new Image()); i.decoding = 'async'; i.src = 'assets/residential2p5d/' + k + '.webp'; }
        return i.complete && i.naturalWidth ? i : null;
      },
      tex21(k, c, r) {
        if (!this.groundSig()) return null;
        const im = this.im21('materials/p21_' + k); if (!im) return null;
        let set = this.t20['21' + k];
        if (!set) {
          set = this.t20['21' + k] = []; const big = document.createElement('canvas'); big.width = big.height = 288; big.getContext('2d').drawImage(im, 0, 0, 288, 288);
          for (let j = 0; j < 9; j++) { const t = document.createElement('canvas'); t.width = t.height = 96; t.getContext('2d').drawImage(big, (j % 3) * 96, ((j / 3) | 0) * 96, 96, 96, 0, 0, 96, 96); set.push(t); }
        }
        return set[(((r % 3) + 3) % 3) * 3 + (((c % 3) + 3) % 3)];
      },
      railsReady() { return !!(this.im21('materials/p21_descampado') && this.im21('materials/p21_patio_baldosa') && this.im21('markings/p21_parking_fila_eo') && this.im20('rails/p20_via_este_oeste') && this.im20('rails/p20_via_norte_sur') && this.im20('materials/p20_grava') && this.im20('materials/p20_solar') && this.im20('materials/p20_hormigon')); },
      // piezas sueltas (sin colisión), con su ancla y altura visible en unidades de mundo
      A20: { 'r21:props/p21_muro_grafiti': [168, 199.9, 55], 'r21:props/p21_azotea': [200, 281.6, 70], 'props/p20_chimenea': [61, 313.2, 175], 'props/p20_deposito': [134, 247.3, 95], 'props/p20_vagon': [166, 172.5, 64], 'props/p20_valla_obra': [134, 146.8, 40], 'props/p20_chatarra': [134, 131.4, 40] },
      IND: [['props/p20_chimenea', 652, 168], ['props/p20_deposito', 2050, 160], ['props/p20_vagon', 1640, 3806], ['props/p20_vagon', 1810, 3806],
            ['props/p20_valla_obra', 1236, 184], ['r21:props/p21_muro_grafiti', 1990, 2008], ['r21:props/p21_muro_grafiti', 560, 1532], ['r21:props/p21_azotea', 88, 822], ['props/p20_valla_obra', 1644, 184], ['props/p20_chatarra', 300, 3392], ['props/p20_chatarra', 636, 3392]],
      draw20(ctx, k, x, y) {
        const im = k.indexOf('r21:') === 0 ? this.im21(k.slice(4)) : this.im20(k); if (!im) return;
        const a = this.A20[k], s = a[2] / (im.naturalHeight - 12), w = im.naturalWidth * s;
        if (k.indexOf('valla') < 0 && k.indexOf('azotea') < 0) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(x + 4, y, w * 0.34, Math.max(4, w * 0.08), 0, 0, 7); ctx.fill(); }
        ctx.drawImage(im, Math.round(x - a[0] * s), Math.round(y - a[1] * s), Math.round(w), Math.round(im.naturalHeight * s));
      },
      ownMarkings() { return this.groundSig() >= 1; },
      // Gasolinera del pack 08 sobre la estación de servicio (la zona de repostar no cambia)
      drawStation(ctx, st) {
        if (!this.on) return false;
        const im = this.im('s8/shops/gasolinera'); if (!im) return false;
        const s = 0.5, w = im.naturalWidth * s, h = im.naturalHeight * s;
        ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(st.x, st.y + 44, w * 0.42, 9, 0, 0, 7); ctx.fill();
        ctx.drawImage(im, Math.round(st.x - 300 * s), Math.round(st.y + 46 - h), Math.round(w), Math.round(h));
        return true;
      },
      // Pack 12: mapa de Collserola ya mezclado (768x1920 = mitad de resolución de x -1536..0, y 0..3840)
      drawMountain(ctx, ax, y0, bx, y1) {
        if (!this.on) return false;
        let im = this.img._mt;
        if (!im && (bx - ax < 420 || window.__loading)) return false;   // solo asoma el borde del monte (o se está calentando el suelo al cargar): basta la textura repetida
        if (!im) { im = this.img._mt = warmDecode(new Image()); im.decoding = 'async'; im.src = 'assets/env/montana_collserola_baked.webp'; }
        if (!im.complete || !im.naturalWidth) return false;
        const sx = Math.max(0, (ax + 1536) / 2), sy = Math.max(0, y0 / 2), sw = Math.min(768 - sx, (bx - ax) / 2), sh = Math.min(1920 - sy, (y1 - y0) / 2);
        if (sw <= 0 || sh <= 0) return false;
        ctx.drawImage(im, sx, sy, sw, sh, sx * 2 - 1536, sy * 2, sw * 2, sh * 2);
        return true;
      },
      // Bosque de Collserola y palmeras en 2.5D: árboles del pack 05 ordenados de atrás adelante y peñascos con volumen.
      // Misma posición y colisión que siempre; solo cambia el dibujo.
      _rocks: null, _treesSorted: null, _treesN: 0,
      rockSprites() {
        if (this._rocks) return this._rocks;
        const out = [];
        for (let v = 0; v < 4; v++) {
          const c = document.createElement('canvas'); c.width = 44; c.height = 34; const g = c.getContext('2d');
          let sd = 7 + v * 13; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
          const pts = []; for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI, r = 15 + rnd() * 6; pts.push([22 + Math.cos(a) * r * 1.15, 26 + Math.sin(a) * r * (0.75 + rnd() * 0.25)]); }
          g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(24, 28, 20, 5, 0, 0, 7); g.fill();
          g.beginPath(); g.moveTo(pts[0][0], 28); pts.forEach(p => g.lineTo(p[0], p[1])); g.lineTo(pts[8][0], 28); g.closePath();
          const gr = g.createLinearGradient(6, 6, 38, 28); gr.addColorStop(0, ['#a49d90', '#9c9384', '#a8a294', '#968e80'][v]); gr.addColorStop(0.55, '#7c766b'); gr.addColorStop(1, '#4f4a43');
          g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(30,26,22,0.7)'; g.lineWidth = 1.2; g.stroke();
          g.strokeStyle = 'rgba(40,36,30,0.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(14 + v * 2, 14); g.lineTo(20, 22); g.lineTo(18 + v, 27); g.stroke();
          g.fillStyle = 'rgba(255,255,240,0.18)'; g.beginPath(); g.ellipse(17, 13, 6, 3, -0.4, 0, 7); g.fill();
          out.push(c);
        }
        return (this._rocks = out);
      },
      // ===== Pack 19: Collserola. Pinos, encinas y rocas del pack en el monte (mismo sitio y colisión), romero,
      // torres eléctricas, guardarraíles y muros de piedra de decorado; arcén de grava y caminos de tierra en el suelo.
      c19: {},
      im19(k) {
        let i = this.c19[k];
        if (!i) { i = this.c19[k] = warmDecode(new Image()); i.decoding = 'async'; i.src = 'assets/collserola2p5d/' + k + '.webp'; }
        return i.complete && i.naturalWidth ? i : null;
      },
      // ancla (px) y altura visible deseada (unidades de mundo) de cada pieza
      A19: { 'vegetation/p19_pino_pinonero': [134, 234.4, 80], 'vegetation/p19_pino_carrasco': [86.8, 260, 84], 'vegetation/p19_encina': [134, 232.2, 72],
             'vegetation/p19_romero': [102, 117.4, 24], 'props/p19_rocas': [100.1, 112.7, 28], 'props/p19_torre_electrica': [102.5, 313.2, 170],
             'props/p19_guardarrail': [134, 88.6, 26], 'props/p19_muro_piedra': [134, 142.2, 40] },
      draw19(ctx, k, x, y, mul) {
        const im = this.im19(k); if (!im) return false;
        const a = this.A19[k], s = a[2] / (im.naturalHeight - 12) * (mul || 1), w = im.naturalWidth * s;
        if (k.indexOf('vegetation/p19_romero') < 0 && k.indexOf('guardarrail') < 0) { ctx.fillStyle = 'rgba(0,0,0,0.24)'; ctx.beginPath(); ctx.ellipse(x + 4, y, w * 0.34, w * 0.1, 0, 0, 7); ctx.fill(); }
        ctx.drawImage(im, Math.round(x - a[0] * s), Math.round(y - a[1] * s), Math.round(w), Math.round(im.naturalHeight * s));
        return true;
      },
      // decorado del monte que no estaba en el mapa: se calcula una vez a partir de las carreteras (no bloquea nada)
      _mtDecor: null,
      mtDecor(G) {
        if (this._mtDecor) return this._mtDecor;
        const D = [];
        D.push({ k: 'props/p19_torre_electrica', x: -820, y: 300 }, { k: 'props/p19_torre_electrica', x: -1240, y: 1180 }, { k: 'props/p19_torre_electrica', x: -470, y: 1560 });
        // guardarraíl en el lado de abajo de los tramos casi horizontales; muro de piedra en el de arriba
        [G.mtRoad, G.mtSpur].forEach((rd, ri) => {
          for (let i = 0; i < rd.length - 1; i++) {
            const [ax, ay] = rd[i], [bx, by] = rd[i + 1], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy);
            if (L < 110 || Math.abs(dy) > Math.abs(dx) * 0.45) continue;
            const mx = (ax + bx) / 2, my = (ay + by) / 2, half = ri ? 35 : 42;
            D.push({ k: 'props/p19_guardarrail', x: mx, y: my + half + 16 });
            if (i % 2 === 0) D.push({ k: 'props/p19_muro_piedra', x: mx + dx * 0.2, y: my - half - 6 });
          }
        });
        return (this._mtDecor = D);
      },
      // caminos de tierra decorativos (al mirador y a una torre) y arcén de grava de la carretera
      mtPaths: [[[-345, 1060], [-300, 1022], [-262, 994]], [[-560, 420], [-640, 372], [-740, 330], [-812, 306]]],
      drawMtPaths(ctx) {
        if (!this.on) return;
        const im = this.im19('materials/p19_camino_tierra'); if (!im) return;
        if (!this._pTierra) this._pTierra = ctx.createPattern(im, 'repeat');
        ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        this.mtPaths.forEach(P => { ctx.beginPath(); P.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.strokeStyle = 'rgba(60,45,30,0.35)'; ctx.lineWidth = 38; ctx.stroke(); ctx.strokeStyle = this._pTierra; ctx.lineWidth = 32; ctx.stroke(); });
        ctx.restore();
      },
      arcen(ctx) {
        if (!this.on) return null;
        const im = this.im19('materials/p19_arcen_grava'); if (!im) return null;
        return this._pGrava || (this._pGrava = ctx.createPattern(im, 'repeat'));
      },
      drawForest(ctx, G) {
        if (!this.on) return false;
        const P = { copa: this.im('vegetation/arbol_copa'), frond: this.im('vegetation/arbol_frondoso'), cipres: this.im('vegetation/cipres'), palm: this.im('vegetation/palmera') };
        if (!P.copa || !P.frond || !P.cipres || !P.palm) return false;
        const ok19 = !!(this.im19('vegetation/p19_pino_pinonero') && this.im19('vegetation/p19_pino_carrasco') && this.im19('vegetation/p19_encina') && this.im19('props/p19_rocas') && this.im19('vegetation/p19_romero'));
        if (!this._treesSorted || this._treesN !== G.trees.length || this._ok19 !== ok19) {
          const all = G.trees.slice();
          if (ok19) this.mtDecor(G).forEach(d => all.push(Object.assign({ kind: 'deco' }, d)));
          this.IND.forEach(([k, x, y]) => all.push({ kind: 'ind', k, x, y }));
          this.p05(G).forEach(o => all.push({ kind: 'p05', k: o.k, x: o.x, y: o.y, s: o.s }));
          // romero junto a uno de cada seis árboles del monte (visual, sin colisión)
          if (ok19) G.trees.forEach(t => { if (t.x < 0 && t.kind !== 'rock' && ((((t.x * 73856093) ^ (t.y * 19349663)) >>> 0) % 6) === 0) all.push({ kind: 'deco', k: 'vegetation/p19_romero', x: t.x + 30, y: t.y + 20 }); });
          this._treesSorted = all.sort((a, b) => a.y - b.y); this._treesN = G.trees.length; this._ok19 = ok19;
        }
        const T = this._treesSorted, R = this.rockSprites(), cam = G.camera, hw = G.canvas.width / 2 / cam.zoom + 90, hh = G.canvas.height / 2 / cam.zoom + 200;
        for (let i = 0; i < T.length; i++) {
          const t = T[i];
          if (Math.abs(t.x - cam.x) > hw || Math.abs(t.y - cam.y) > hh) continue;
          if (t.kind === 'deco') { this.draw19(ctx, t.k, t.x, t.y); continue; }
          if (t.kind === 'ind') { this.draw20(ctx, t.k, t.x, t.y); continue; }
          if (t.kind === 'p05') { this.drawSprite(ctx, t.k, t.x, t.y, t.s); continue; }
          const hsh = ((t.x * 73856093) ^ (t.y * 19349663)) >>> 0;
          if (t.kind === 'rock') {
            if (ok19) { this.draw19(ctx, 'props/p19_rocas', t.x, t.y + 8, t.s * (0.85 + (hsh & 3) * 0.08)); continue; }
            const im = R[hsh & 3], k = 0.9 * t.s; ctx.drawImage(im, Math.round(t.x - 22 * k), Math.round(t.y + 6 - 30 * k), Math.round(44 * k), Math.round(34 * k)); continue;
          }
          const sway = Math.sin(G.tick * 0.9 + t.x * 0.01) * 0.8;
          if (ok19 && t.kind !== 'palm' && t.x < 0) {      // monte: pino piñonero, pino carrasco, encina (y algún ciprés)
            const r = hsh % 100, k = r < 38 ? 'vegetation/p19_pino_pinonero' : r < 70 ? 'vegetation/p19_pino_carrasco' : r < 90 ? 'vegetation/p19_encina' : null;
            if (k) { this.draw19(ctx, k, t.x + sway, t.y + 8, t.s); continue; }
          }
          let im, sc;
          if (t.kind === 'palm') { im = P.palm; sc = 0.62; }
          else { const r = hsh % 100; if (r < 55) { im = P.copa; sc = 0.62; } else if (r < 80) { im = P.frond; sc = 0.6; } else { im = P.cipres; sc = 0.62; } sc *= t.s; }
          const w = im.naturalWidth * sc, h = im.naturalHeight * sc, gy = t.y + 8;
          ctx.fillStyle = 'rgba(0,0,0,0.26)'; ctx.beginPath(); ctx.ellipse(t.x + 4, gy, w * 0.36, w * 0.11, 0, 0, 7); ctx.fill();
          ctx.drawImage(im, Math.round(t.x - w / 2 + sway), Math.round(gy - h), Math.round(w), Math.round(h));
        }
        return true;
      },
      // Playa: sombrillas 2.5D dibujadas (una por color, se guardan en caché) y barca con volumen
      _umb: {},
      umbrella(col) {
        let c = this._umb[col]; if (c) return c;
        c = document.createElement('canvas'); c.width = 60; c.height = 56; const g = c.getContext('2d');
        g.strokeStyle = '#d6d3d1'; g.lineWidth = 2; g.beginPath(); g.moveTo(30, 18); g.lineTo(31, 54); g.stroke();             // mástil
        g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(32, 20); g.lineTo(32.5, 54); g.stroke();
        for (let i = 0; i < 8; i++) {                                                                                        // lona a gajos
          const a0 = Math.PI + i * Math.PI / 8, a1 = a0 + Math.PI / 8;
          g.fillStyle = i % 2 ? '#f8fafc' : col; g.beginPath(); g.moveTo(30, 6);
          g.lineTo(30 + Math.cos(a0) * 28, 22 + Math.sin(a0) * 4 + 4); g.lineTo(30 + Math.cos(a1) * 28, 22 + Math.sin(a1) * 4 + 4); g.closePath(); g.fill();
        }
        g.fillStyle = 'rgba(0,0,0,0.18)'; g.beginPath(); g.moveTo(30, 6); g.lineTo(58, 26); g.lineTo(44, 27); g.closePath(); g.fill();   // lado en sombra
        g.fillStyle = col; for (let x = 3; x < 57; x += 6) { g.beginPath(); g.arc(x, 26.5, 2.2, 0, Math.PI); g.fill(); }                 // flecos
        g.strokeStyle = 'rgba(40,30,20,0.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(2, 26); g.lineTo(30, 6); g.lineTo(58, 26); g.stroke();
        return (this._umb[col] = c);
      },
      drawUmbrella(ctx, u) {
        if (!this.on) return false;
        if (this.drawSombrilla(ctx, u)) return true;
        if (u.tw) { ctx.fillStyle = u.c; ctx.beginPath(); ctx.moveTo(u.x + 10, u.y + 10); ctx.lineTo(u.x + 42, u.y + 6); ctx.lineTo(u.x + 46, u.y + 20); ctx.lineTo(u.x + 14, u.y + 24); ctx.closePath(); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.beginPath(); ctx.moveTo(u.x + 12, u.y + 16); ctx.lineTo(u.x + 44, u.y + 12); ctx.lineTo(u.x + 44.6, u.y + 14.5); ctx.lineTo(u.x + 12.6, u.y + 18.5); ctx.closePath(); ctx.fill(); }
        ctx.fillStyle = 'rgba(80,60,30,0.28)'; ctx.beginPath(); ctx.ellipse(u.x + 12, u.y + 16, 36, 12, 0.15, 0, 7); ctx.fill();   // sombra de la lona en la arena
        ctx.drawImage(this.umbrella(u.c), Math.round(u.x - 42), Math.round(u.y + 14 - 78), 84, 78);          // 1,4x: a escala de la gente
        return true;
      },
      drawBoat(ctx, x, y, tick) {
        if (!this.on) return false;
        const pq = this.im18('props/p18_pesquero');
        if (pq) { const s = 0.46; ctx.fillStyle = 'rgba(0,30,60,0.3)'; ctx.beginPath(); ctx.ellipse(x, y + 18, 84, 12, 0, 0, 7); ctx.fill(); ctx.drawImage(pq, x - 198 * s, y + 20 - 331.68 * s, pq.naturalWidth * s, pq.naturalHeight * s); return true; }
        ctx.fillStyle = 'rgba(0,30,60,0.35)'; ctx.beginPath(); ctx.ellipse(x, y + 16, 70, 10, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#7c2d12'; ctx.beginPath(); ctx.moveTo(x - 66, y - 4); ctx.lineTo(x + 62, y - 4); ctx.quadraticCurveTo(x + 74, y - 2, x + 68, y + 6); ctx.lineTo(x + 50, y + 14); ctx.lineTo(x - 54, y + 14); ctx.lineTo(x - 66, y - 4); ctx.fill();   // casco
        ctx.fillStyle = '#e7e5e4'; ctx.fillRect(x - 66, y - 7, 136, 4);                                                    // borda
        ctx.fillStyle = '#1e3a8a'; ctx.fillRect(x - 54, y + 6, 104, 3);                                                     // franja
        ctx.fillStyle = '#f1f5f9'; ctx.fillRect(x - 18, y - 26, 32, 20); ctx.fillStyle = '#cbd5e1'; ctx.fillRect(x + 14, y - 26, 6, 20);   // cabina
        ctx.fillStyle = '#7dd3fc'; ctx.fillRect(x - 13, y - 21, 9, 7); ctx.fillRect(x + 1, y - 21, 9, 7);
        ctx.fillStyle = '#b91c1c'; ctx.fillRect(x - 20, y - 29, 42, 4);
        ctx.strokeStyle = '#78716c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 34, y - 6); ctx.lineTo(x + 34, y - 44); ctx.stroke();   // palo
        ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 70, y + 12 + Math.sin(tick * 2) * 2); ctx.lineTo(x - 90, y + 14); ctx.stroke();
        return true;
      },
      // ===== Pack 18: costa (arena, agua, espuma) y decorado de puerto y playa =====
      c18: {},
      im18(k) {
        let i = this.c18[k];
        if (!i) { i = this.c18[k] = warmDecode(new Image()); i.decoding = 'async'; i.src = 'assets/coast2p5d/' + k + '.webp'; }
        return i.complete && i.naturalWidth ? i : null;
      },
      _pat: {},
      pat(ctx, k) { let p = this._pat[k]; if (p) return p; const im = this.im18('materials/p18_' + k); if (!im) return null; return (this._pat[k] = ctx.createPattern(im, 'repeat')); },
      seaOK(ctx) { return this.on && !!(this.pat(ctx, 'arena_seca') && this.pat(ctx, 'arena_humeda') && this.pat(ctx, 'agua_somera') && this.pat(ctx, 'agua_profunda') && this.im18('overlays/p18_espuma_4f')); },
      // arena seca (se repite cada 256 unidades de mundo, anclada al mundo)
      drawSand(ctx, x, y, w, h) { if (!this.seaOK(ctx)) return false; ctx.fillStyle = this._pat.arena_seca; ctx.fillRect(x, y, w, h); return true; },
      // orilla húmeda + agua somera que se oscurece mar adentro + espuma de 4 fases (sin gradientes ni trazos por fotograma)
      drawSea(ctx, poly, y0, y1, tick) {
        if (!this.seaOK(ctx)) return false;
        ctx.fillStyle = this._pat.arena_humeda; poly(-30 + Math.sin(tick * 0.8) * 8); ctx.fill();
        ctx.fillStyle = this._pat.agua_somera; poly(0); ctx.fill();
        ctx.fillStyle = this._pat.agua_profunda;
        for (let k = 1; k <= 4; k++) { ctx.globalAlpha = 0.3; poly(60 + k * 45); ctx.fill(); }
        ctx.globalAlpha = 1;
        const fo = this.im18('overlays/p18_espuma_4f'), f = ((tick * 3) | 0) & 3, sw = Math.sin(tick * 1.1) * 5;
        for (let y = Math.floor(y0 / 32) * 32; y < y1 + 32; y += 32) {
          if (y < 0 || y >= WORLD_H) continue;
          ctx.drawImage(fo, f * 64, y % 256, 64, 32, shoreX(y + 16) - 27 + sw, y, 64, 32);
        }
        return true;
      },
      // Playa horneada: paseo + arena + agua (somera y profunda) se pintan UNA vez por franja de 512 px en un canvas y luego es 1 drawImage por frame.
      // Solo se anima la orilla húmeda (dos franjas finas) y la espuma. Antes: 6 rellenos de patrón a pantalla completa cada frame.
      _sh: {}, _shN: [],
      shoreReady(ctx) { return this.seaOK(ctx) && !!this.groundSig() && !!this.tex('losa_piedra'); },
      shoreBake(ctx, k) {
        let c = this._sh[k]; if (c) return c;
        const X0 = 2592, W = 1430, H = 512, Y0 = k * H;
        c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.translate(-X0, -Y0);
        const pano = this.tex('losa_piedra');
        for (let col = 27; col <= 29; col++) for (let r = Math.floor(Y0 / 96); r <= Math.min(39, Math.floor((Y0 + H) / 96)); r++) g.drawImage(pano, col * 96, r * 96, 96, 96);
        g.fillStyle = 'rgba(40,36,30,0.65)'; g.fillRect(2880, Y0, 6, H);
        g.fillStyle = this._pat.arena_seca; g.fillRect(2886, Y0, 4000 - 2886, H);
        const poly = (off) => { g.beginPath(); g.moveTo(4010, Y0); for (let y = Y0; y <= Y0 + H + 24; y += 24) g.lineTo(shoreX(Math.min(y, WORLD_H)) + off, y); g.lineTo(4010, Y0 + H + 24); g.closePath(); };
        g.fillStyle = this._pat.arena_humeda; poly(-30); g.fill();
        g.fillStyle = this._pat.agua_somera; poly(0); g.fill();
        g.fillStyle = this._pat.agua_profunda;
        for (let j = 1; j <= 4; j++) { g.globalAlpha = 0.3; poly(60 + j * 45); g.fill(); }
        this._sh[k] = c; this._shN.push(k);
        if (this._shN.length > (this._shMax || 4)) delete this._sh[this._shN.shift()];
        return c;
      },
      drawShore(ctx, x0, x1, y0, y1, tick) {
        if (!this.shoreReady(ctx)) return false;
        const ax = Math.max(2592, x0), bx = Math.min(4022, x1); if (bx <= ax) return true;
        this._shMax = Math.max(CargaTotal.on ? 8 : 4, Math.floor(y1 / 512) - Math.floor(y0 / 512) + 2);      // siempre más que las visibles: si no, se rehornean en cada fotograma
        for (let k = Math.max(0, Math.floor(y0 / 512)); k <= Math.min(7, Math.floor(y1 / 512)); k++) {
          const c = this.shoreBake(ctx, k), ty = Math.max(y0, k * 512), by = Math.min(y1, k * 512 + 512);
          if (by > ty) ctx.drawImage(c, ax - 2592, ty - k * 512, bx - ax, by - ty, ax, ty, bx - ax, by - ty);
        }
        // orilla húmeda animada: franja de arena seca y franja húmeda que se mueve (solo dos tiras finas)
        const e = -30 + Math.sin(tick * 0.8) * 8;
        const band = (a, b) => { ctx.beginPath(); let y = Math.floor(y0 / 24) * 24; ctx.moveTo(shoreX(y) + a, y); for (; y <= y1 + 24; y += 24) ctx.lineTo(shoreX(Math.min(y, WORLD_H)) + a, y); for (; y >= Math.floor(y0 / 24) * 24; y -= 24) ctx.lineTo(shoreX(Math.min(y, WORLD_H)) + b, y); ctx.closePath(); };
        if (shoreX(y0) < x0 - 120 && shoreX(y1) < x0 - 120) return true;
        ctx.fillStyle = this._pat.arena_seca; band(-40, e); ctx.fill();
        ctx.fillStyle = this._pat.arena_humeda; band(e, 0); ctx.fill();
        const fo = this.im18('overlays/p18_espuma_4f'), f = ((tick * 3) | 0) & 3, sw = Math.sin(tick * 1.1) * 5;
        for (let y = Math.floor(y0 / 32) * 32; y < y1 + 32; y += 32) {
          if (y < 0 || y >= WORLD_H) continue;
          const fx = shoreX(y + 16) - 27 + sw; if (fx > x1 || fx + 64 < x0) continue;
          ctx.drawImage(fo, f * 64, y % 256, 64, 32, fx, y, 64, 32);
        }
        return true;
      },
      // decorado de playa fijo: [asset, x (o null = en la orilla + dx), y, escala, dx]
      beach: [['props/p18_espigon', null, 640, 0.6, 10], ['props/p18_espigon', null, 2330, 0.6, 10],
              ['props/p18_caseta', 3250, 880, 0.22], ['props/p18_caseta', 3390, 1830, 0.22], ['props/p18_caseta', 3330, 2440, 0.22],
              ['props/p18_lancha', null, 1580, 0.3, -40], ['props/p18_redes', null, 1640, 0.26, -150], ['props/p18_lancha', null, 2200, 0.3, 120]],
      drawBeachDecor(ctx, x0, x1, y0, y1) {
        if (!this.on) return;
        const A = { 'props/p18_espigon': [166, 207], 'props/p18_caseta': [133, 325], 'props/p18_lancha': [166, 147], 'props/p18_redes': [166, 208] };
        for (let i = 0; i < this.beach.length; i++) {
          const [k, bx, y, s, dx] = this.beach[i], x = bx === null ? shoreX(y) + dx : bx;
          if (x < x0 - 200 || x > x1 + 200 || y < y0 - 40 || y > y1 + 260) continue;
          const im = this.im18(k); if (!im) continue;
          const a = A[k];
          if (k !== 'props/p18_espigon') { ctx.fillStyle = 'rgba(60,40,20,0.22)'; ctx.beginPath(); ctx.ellipse(x + 6, y, im.naturalWidth * s * 0.36, 7, 0, 0, 7); ctx.fill(); }
          ctx.drawImage(im, x - a[0] * s, y - a[1] * s, im.naturalWidth * s, im.naturalHeight * s);
        }
      },
      SOMB: { '#ef4444': 'roja', '#facc15': 'amarilla', '#38bdf8': 'azul' },
      drawSombrilla(ctx, u) {            // sombrilla con tumbona (solo las que no tienen toalla y son de esos colores)
        if (u.tw || !this.SOMB[u.c]) return false;
        const im = this.im18('props/p18_sombrilla_' + this.SOMB[u.c]); if (!im) return false;
        const s = 0.24; ctx.fillStyle = 'rgba(80,60,30,0.25)'; ctx.beginPath(); ctx.ellipse(u.x + 12, u.y + 16, 34, 11, 0.15, 0, 7); ctx.fill();
        ctx.drawImage(im, u.x - 171.5 * s, u.y + 14 - 325 * s, im.naturalWidth * s, im.naturalHeight * s); return true;
      },
      // contenedores del puerto (6 colores) y grúas, con su volumen
      CONT: ['rojo', 'azul', 'verde', 'ocre', 'turquesa', 'violeta'],
      drawContainer(ctx, b, i) {
        if (!this.on) return false;
        const im = this.im18('props/p18_contenedor_' + this.CONT[i % 6]); if (!im) return false;
        const s = 0.4; ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(b.x + 4, b.y + b.h - 14, b.w + 6, 20);
        ctx.drawImage(im, b.x + b.w / 2 - 166 * s, b.y + b.h + 6 - 237 * s, im.naturalWidth * s, im.naturalHeight * s); return true;
      },
      drawCrane(ctx, gx, gy) {
        if (!this.on) return false;
        const im = this.im18('props/p18_grua'); if (!im) return false;
        const s = 0.62; ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(gx + 10, gy + 44, 92, 18, 0, 0, 7); ctx.fill();
        ctx.drawImage(im, gx - 214.65 * s, gy + 46 - 382.32 * s, im.naturalWidth * s, im.naturalHeight * s); return true;
      },
      // Tranvía del paseo en 2.5D: techo + cara visible (frontal si baja, trasera si sube). Se dibuja una vez por sentido.
      _tram: {},
      tramSprite(front) {
        const k = front ? 'f' : 'r'; if (this._tram[k]) return this._tram[k];
        const S = 2, W = 60, L = 156, HP = 50, c = document.createElement('canvas'); c.width = W * S; c.height = (L + HP + 8) * S;
        const g = c.getContext('2d'); g.scale(S, S);
        const x0 = 9, x1 = 51, r0 = 4, r1 = r0 + L, f1 = r1 + HP;                              // techo r0..r1, cara r1..f1
        const rr = (x, y, w, h, r, col) => { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
        // laterales asomando (volumen): franja azul a cada lado del techo
        rr(x0 - 3, r0 + 6, x1 - x0 + 6, L - 4, 5, '#1e40af');
        for (let y = r0 + 14; y < r1 - 10; y += 19) { g.fillStyle = '#0f172a'; g.fillRect(x0 - 3, y, 3, 12); g.fillRect(x1, y, 3, 12); g.fillStyle = 'rgba(186,230,253,0.55)'; g.fillRect(x0 - 3, y, 1, 12); g.fillRect(x1 + 2, y, 1, 12); }
        // techo
        rr(x0, r0, x1 - x0, L, 8, '#cbd5e1');
        g.fillStyle = '#94a3b8'; g.fillRect(x0 + 2, r0 + 6, 3, L - 12); g.fillRect(x1 - 5, r0 + 6, 3, L - 12);          // canalones
        rr(x0 + 10, r0 + 14, x1 - x0 - 20, L - 28, 4, '#e2e8f0');                                                         // claraboya
        for (let y = r0 + 22; y < r1 - 20; y += 16) { g.fillStyle = '#64748b'; g.fillRect(x0 + 14, y, x1 - x0 - 28, 2); }
        // pantógrafo
        const pm = r0 + L / 2; g.strokeStyle = '#1f2937'; g.lineWidth = 1.6; g.beginPath();
        g.moveTo(30, pm - 16); g.lineTo(20, pm); g.lineTo(30, pm + 16); g.lineTo(40, pm); g.closePath(); g.stroke();
        g.fillStyle = '#334155'; g.fillRect(16, pm - 2, 28, 4);
        g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x0 + (x1 - x0) / 2, r0 + 4, (x1 - x0) / 2 - 2, L - 8);           // lado en sombra
        // cara visible
        rr(x0 - 3, r1 - 6, x1 - x0 + 6, HP + 6, 6, '#1d4ed8');
        g.fillStyle = '#f5f0dc'; g.fillRect(x0 - 3, r1 + 8, x1 - x0 + 6, 5);                                               // franja crema
        g.fillStyle = '#111827'; g.fillRect(x0 + 3, r1 - 3, x1 - x0 - 6, 7);                                              // letrero
        g.fillStyle = '#fbbf24'; g.font = 'bold 5px monospace'; g.textAlign = 'center'; g.fillText(front ? 'BARCELONETA' : '129', 30, r1 + 2.6);
        g.fillStyle = '#0c4a6e'; g.fillRect(x0 + 1, r1 + 15, 19, 16); g.fillRect(x1 - 20, r1 + 15, 19, 16);              // cristales
        g.fillStyle = 'rgba(186,230,253,0.65)'; g.beginPath(); g.moveTo(x0 + 2, r1 + 30); g.lineTo(x0 + 12, r1 + 16); g.lineTo(x0 + 16, r1 + 16); g.lineTo(x0 + 6, r1 + 30); g.fill();
        g.beginPath(); g.moveTo(x1 - 19, r1 + 30); g.lineTo(x1 - 9, r1 + 16); g.lineTo(x1 - 6, r1 + 16); g.lineTo(x1 - 16, r1 + 30); g.fill();
        g.fillStyle = front ? '#fef3c7' : '#dc2626';                                                                      // faros / pilotos
        g.beginPath(); g.arc(x0 + 5, r1 + 38, 2.6, 0, 7); g.arc(x1 - 5, r1 + 38, 2.6, 0, 7); g.fill();
        g.fillStyle = '#f5f0dc'; g.font = 'bold 6px monospace'; g.fillText(front ? '129' : 'TMB', 30, r1 + 40);
        g.fillStyle = '#374151'; g.fillRect(x0 - 3, f1 - 4, x1 - x0 + 6, 4);                                              // parachoques
        g.fillStyle = '#111'; g.fillRect(x0, f1, 8, 4); g.fillRect(x1 - 8, f1, 8, 4);                                     // bogies
        return (this._tram[k] = c);
      },
      drawTram(ctx, t) {
        if (!this.on) return false;
        // pack 22: tranvía azul dibujado (vista S bajando, N subiendo); si no ha cargado, el de código
        const T = this.img._tram22 || (this.img._tram22 = Object.assign(new Image(), { src: 'assets/vehicles/tram_blau_22.webp' }));
        if (T.complete && T.naturalWidth) {
          const i = t.dir > 0 ? 2 : 6, s = 0.85;
          ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(t.x - 24, t.y - 22, 54, 84, 10); ctx.fill();
          ctx.drawImage(T, (i & 3) * 256, (i >> 2) * 216, 256, 216, t.x - 128 * s, t.y + 22 - 145 * s, 256 * s, 216 * s);
          return true;
        }
        ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.beginPath(); ctx.roundRect(t.x - 26, t.y - 70, 60, 156, 10); ctx.fill();   // sombra en el suelo
        const c = this.tramSprite(t.dir > 0);
        ctx.drawImage(c, t.x - 30, t.y + 82 - (c.height / 2), 60, c.height / 2);
        return true;
      },
      drawTramStop(ctx, X, sy) {
        if (!this.on) return false;
        const x = X + 38;
        ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(x + 6, sy + 2, 14, 4, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#4b5563'; ctx.fillRect(x - 1.5, sy - 52, 3, 54);                                                  // poste
        ctx.fillStyle = '#1e3a8a'; ctx.beginPath(); ctx.roundRect(x - 12, sy - 66, 24, 18, 3); ctx.fill();               // placa
        ctx.fillStyle = '#facc15'; ctx.fillRect(x - 12, sy - 66, 24, 4);
        ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 7px "Share Tech Mono", monospace'; ctx.textAlign = 'center'; ctx.fillText('TRAM', x, sy - 53);
        ctx.fillStyle = '#e5e7eb'; ctx.font = 'bold 9px "Share Tech Mono", monospace'; ctx.textAlign = 'left'; ctx.fillText('TRANVIA', x + 16, sy - 4);
        return true;
      },
      // Suelo de la calle de prueba (antes que edificios, coches y peatones): acera más cálida y bordillos con canto visible.
      drawGround(ctx, G) {
        if (!this.on || this.groundSig()) return;
        const Z = this.Z, hw = G.canvas.width / 2 / G.camera.zoom + 60, hh = G.canvas.height / 2 / G.camera.zoom + 60;
        if (Z.x0 > G.camera.x + hw || Z.x1 < G.camera.x - hw || Z.y0 - 20 > G.camera.y + hh || Z.y1 + 20 < G.camera.y - hh) return;
        const segs = []; let x = Z.x0;
        this.roadCols.forEach(c => { const a = c * 96, b = a + 96; if (b <= Z.x0 || a >= Z.x1) return; if (a > x) segs.push([x, a]); x = Math.max(x, b); });
        if (x < Z.x1) segs.push([x, Z.x1]);
        ctx.save();
        ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#eadfcd';
        segs.forEach(([a, b]) => ctx.fillRect(a, Z.y0, b - a, Z.y1 - Z.y0));
        ctx.globalCompositeOperation = 'source-over';
        segs.forEach(([a, b]) => {
          // bordillo sur (la cámara ve su cara): canto claro, cara y sombra sobre el asfalto
          ctx.fillStyle = '#d9d2c4'; ctx.fillRect(a, Z.y1 - 3, b - a, 2);
          ctx.fillStyle = '#7d766a'; ctx.fillRect(a, Z.y1 - 1, b - a, 4);
          ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(a, Z.y1 + 3, b - a, 3);
          // bordillo norte (cara oculta): solo el canto
          ctx.fillStyle = 'rgba(217,210,196,0.9)'; ctx.fillRect(a, Z.y0, b - a, 2);
          // bordillos laterales junto a las calzadas verticales
          [[a, 1], [b, -1]].forEach(([e, d]) => { if (e <= Z.x0 || e >= Z.x1) return; ctx.fillStyle = '#d9d2c4'; ctx.fillRect(d > 0 ? e : e - 2, Z.y0, 2, Z.y1 - Z.y0 + 2); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(d > 0 ? e - 3 : e, Z.y0, 3, Z.y1 - Z.y0 + 2); });
        });
        ctx.restore();
      },
      // Farola del motor (todo el mapa con #ciudad25d): farola clásica 2.5D apoyada en su punto de suelo
      drawLamp(ctx, sl) {
        if (!this.on) return false;
        const hv = ((sl.x * 7919) ^ (sl.y * 104729)) >>> 0, kf = hv % 10 < 6 ? 'props/farola_clasica' : hv % 10 < 8 ? 'props/farola_curva' : 'props/farola_triple';
        const im = this.im(kf) || this.im('props/farola_clasica'); if (!im) return false;
        const s = 0.42, w = im.naturalWidth * s, h = im.naturalHeight * s;
        ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(sl.x + 2, sl.y + 14, 6, 2.5, 0, 0, 7); ctx.fill();
        ctx.drawImage(im, Math.round(sl.x - w / 2), Math.round(sl.y + 14 - h), Math.round(w), Math.round(h));
        return true;
      },
      // Objeto del juego (todo el mapa con #ciudad25d) dibujado con su pieza 2.5D, apoyada en su punto de suelo
      drawSprite(ctx, k, x, gy, sc) {
        if (!this.on) return false;
        const im = this.im(k); if (!im) return false;
        const w = im.naturalWidth * sc, h = im.naturalHeight * sc;
        ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(x + 2, gy, w * 0.36, w * 0.09, 0, 0, 7); ctx.fill();
        ctx.drawImage(im, Math.round(x - w / 2), Math.round(gy - h), Math.round(w), Math.round(h));
        return true;
      },
      // Cabina de encargo (todo el mapa con #ciudad25d): cabina 2.5D (el aviso y el anillo los sigue dibujando el motor)
      drawBooth(ctx, bt) {
        if (!this.on) return false;
        const im = this.im('props/cabina'); if (!im) return false;
        const s = 0.42, w = im.naturalWidth * s, h = im.naturalHeight * s;
        ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(bt.x + 2, bt.y + 12, 10, 3, 0, 0, 7); ctx.fill();
        ctx.drawImage(im, Math.round(bt.x - w / 2), Math.round(bt.y + 12 - h), Math.round(w), Math.round(h));
        return true;
      },
      // Semáforo 2.5D con la luz encendida encima (el estado lo sigue decidiendo el motor)
      drawSemaforo(ctx, x, y, st) {
        if (!this.on) return false;
        const im = this.im('props/semaforo'); if (!im) return false;
        const s = 0.44, w = im.naturalWidth * s, h = im.naturalHeight * s, x0 = Math.round(x - w / 2), y0 = Math.round(y + 12 - h);
        ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(x + 2, y + 12, 6, 2.5, 0, 0, 7); ctx.fill();
        ctx.drawImage(im, x0, y0, Math.round(w), Math.round(h));
        ctx.fillStyle = '#0b0b0e'; ctx.fillRect(x0 + 4, y0 + 2, 8, 17);
        const L = { R: ['#ef4444', 5], Y: ['#fbbf24', 10.5], G: ['#22c55e', 16] };
        for (const k in L) { const on = st === k; ctx.fillStyle = on ? L[k][0] : 'rgba(70,70,76,0.9)'; ctx.beginPath(); ctx.arc(x0 + 8, y0 + L[k][1], 2.2, 0, 7); ctx.fill();
          if (on) { ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.arc(x0 + 8, y0 + L[k][1], 6, 0, 7); ctx.fill(); ctx.globalAlpha = 1; } }
        return true;
      },
      // Boca de metro 2.5D (el nombre de la estación lo sigue poniendo el motor)
      drawMetro(ctx, st) { return this.drawSprite(ctx, 'props/metro', st.x, st.y + 26, 0.42); },
      // Mobiliario del pack 05 repartido por todo el mapa (decorado, sin colisión): árbol florido, jardinera y banco de
      // piedra en las aceras bajo los edificios, señales de aparcamiento en las gasolineras, prohibido en las entradas
      // a contramano de las calles de sentido único y vallas en el descampado del Paralelo.
      _p05: null,
      p05(G) {
        if (this._p05) return this._p05;
        const P = [], K = 96, RC = G.roadTileCols, RR = G.roadTileRows;
        const busy = (x, y, d) => G.streetlights.some(o => Math.hypot(o.x - x, o.y - y) < d) || G.props.some(o => Math.hypot(o.x - x, o.y - y) < d + 10) ||
          G.booths.some(o => Math.hypot(o.x - x, o.y - y) < d + 14) || P.some(o => Math.hypot(o.x - x, o.y - y) < d) ||
          G.buildings.some(b => x > b.x - 6 && x < b.x + b.w + 6 && y > b.y - 4 && y < b.y + b.h + 8) ||
          RC.some(c => x > c * K - 10 && x < c * K + K + 10) || RR.some(r => y > r * K - 6 && y < r * K + K + 4) || (this.zone(x, y) && y > 960);
        const kinds = ['vegetation/arbol_florido', 'vegetation/jardinera', 'props/banco_piedra'], sc = { 'vegetation/arbol_florido': 0.5, 'vegetation/jardinera': 0.36, 'props/banco_piedra': 0.5 };
        let n = 0;
        G.buildings.forEach(b => {
          if (b.cont || b.custom || b.x < 0 || b.x > 2600 || b.y > 3500) return;
          const rr = RR.find(r => r * K >= b.y + b.h); if (rr === undefined) return;      // primera calzada bajo el edificio
          const yb = rr * K;
          const dx = b.doorX !== null && b.doorX !== undefined ? b.doorX : b.x + b.w / 2;
          [b.x + 34, b.x + b.w - 34].forEach(x => {
            if (Math.abs(x - dx) < 60) return;
            const k = kinds[n % 3], y = yb - 14;
            if (!busy(x, y, 40)) { P.push({ k, x, y, s: sc[k] }); n++; }
          });
        });
        G.stations.forEach(st => { [[-96, -92], [96, -92]].forEach(([ox, oy]) => { const x = st.x + ox, y = st.y + oy; if (!P.some(o => Math.hypot(o.x - x, o.y - y) < 30)) P.push({ k: 'props/senal_parking', x, y, s: 0.4 }); }); });
        for (const c in G.oneWayCols) { const down = Math.cos(G.oneWayCols[c] - Math.PI / 2) > 0; RR.forEach(r => { if (r <= 2 || r >= 36) return; const x = +c * K + K + 14, y = down ? r * K + K + 30 : r * K - 18; if (!busy(x, y, 24)) P.push({ k: 'props/senal_prohibido', x, y, s: 0.38 }); }); }
        for (const r in G.oneWayRows) { const east = Math.cos(G.oneWayRows[r]) > 0; RC.forEach(c => { if (c <= 2) return; const x = east ? c * K + K + 26 : c * K - 26, y = +r * K - 12; if (!busy(x, y, 24)) P.push({ k: 'props/senal_prohibido', x, y, s: 0.38 }); }); }
        [[330, 1168], [430, 1168], [632, 1168]].forEach(([x, y]) => P.push({ k: 'props/valla', x, y, s: 0.5 }));
        return (this._p05 = P);
      },
      // Rótulo del edificio: placa con el nombre (siempre, ajustado a la fachada) y las acciones en una segunda línea
      // que solo aparece al acercarte (así los rótulos de edificios vecinos no se pisan).
      plaque(ctx, b, G) {
        const P = G.player, cx = b.x + b.w / 2, dist = P ? Math.hypot(P.x - cx, P.y - (b.y + b.h)) : 999;
        const near = Math.max(0, Math.min(1, (300 - dist) / 120));                          // 0 lejos · 1 cerca
        const maxW = Math.max(60, b.w - 24), FONT = '"Chakra Petch", "Share Tech Mono", ui-monospace, monospace';
        const fit = (txt, px, wt) => { let f = px; ctx.font = `${wt} ${f}px ${FONT}`; while (f > 8 && ctx.measureText(txt).width > maxW - 14) { f -= 0.5; ctx.font = `${wt} ${f}px ${FONT}`; } return f; };
        const name = String(b.name || '').toUpperCase(), tag = b.tag ? String(b.tag) : '';
        ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const f1 = fit(name, 12, 700), w1 = ctx.measureText(name).width + 14;
        let w2 = 0, f2 = 0; if (tag && near > 0) { f2 = fit(tag, 10, 600); w2 = ctx.measureText(tag).width + 14; }
        const W = Math.min(maxW, Math.max(w1, w2)), h1 = 17, h2 = near > 0 && tag ? 14 * near : 0, y1 = b.y + b.h - 24 - h2;
        const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };
        ctx.fillStyle = 'rgba(12,10,14,0.82)'; rr(cx - W / 2, y1, W, h1 + h2, 5); ctx.fill();
        ctx.strokeStyle = b.neonColor || '#fbbf24'; ctx.globalAlpha = 0.85; ctx.lineWidth = 1; ctx.stroke(); ctx.globalAlpha = 1;
        ctx.font = `700 ${f1}px ${FONT}`; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.strokeText(name, cx, y1 + h1 / 2 + 0.5);
        ctx.fillStyle = b.neonColor || '#fbbf24'; ctx.fillText(name, cx, y1 + h1 / 2 + 0.5);
        if (h2 > 1) { ctx.globalAlpha = near; ctx.font = `600 ${f2}px ${FONT}`; ctx.fillStyle = '#e7e5e4'; ctx.fillText(tag, cx, y1 + h1 + h2 / 2 - 1); ctx.globalAlpha = 1; }
        ctx.restore();
      },
      // Marca de puerta: aro fino tumbado en el suelo; al acercarte se enciende y aparece una flecha que señala la entrada.
      doorMark(ctx, b, G) {
        const near = G.nearP(b.doorX, b.doorY, 190), off = b.cooldown > 0, c = off ? '#94a3b8' : (b.neonColor || '#fbbf24'), p = 0.5 + 0.5 * Math.sin(G.tick * 4);
        ctx.save(); ctx.translate(b.doorX, b.doorY); ctx.strokeStyle = ctx.fillStyle = c;
        ctx.globalAlpha = near ? 0.16 + p * 0.1 : 0.07; ctx.beginPath(); ctx.ellipse(0, 0, 24, 13, 0, 0, 7); ctx.fill();
        ctx.globalAlpha = near ? 0.95 : 0.45; ctx.lineWidth = 2; ctx.stroke();
        if (near && !off) { const y = -26 - p * 5; ctx.beginPath(); ctx.moveTo(-8, y - 7); ctx.lineTo(8, y - 7); ctx.lineTo(0, y + 3); ctx.closePath(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.stroke(); ctx.fill(); }
        ctx.restore();
      },
      // Paso 1 (con los edificios). Devuelve false para usar el tejado de siempre.
      drawInside(ctx, b, G) {
        if (!this.active(b) || !this.ready(b)) return false;
        // sombra de contacto al pie de la fachada: elíptica, más oscura en el centro y difuminada en los extremos
        if (!this._shade) { const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(0,0,0,0.5)'); g.addColorStop(0.6, 'rgba(0,0,0,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); this._shade = g; }
        ctx.save(); ctx.translate(b.x + b.w / 2, b.y + b.h - 2); ctx.scale(b.w * 0.6, 16); ctx.fillStyle = this._shade; ctx.fillRect(-1, 0, 2, 1); ctx.restore();
        this.drawPieces(ctx, b, false);
        this.plaque(ctx, b, G);
        if (b.doorX !== null) {
          this.doorMark(ctx, b, G);
        }
        return true;
      },
      // Paso 2 (después de coches, peatones y jugador): lo que asoma por encima de la manzana, y el mobiliario de la acera.
      drawOverhang(ctx, G) {
        const hw = G.canvas.width / 2 / G.camera.zoom + 160, hh = G.canvas.height / 2 / G.camera.zoom + 160;
        const bs = G.buildings;
        for (let i = 0; i < bs.length; i++) {
          const b = bs[i];
          if (!this.active(b) || !b._c25 || b.x > G.camera.x + hw || b.x + b.w < G.camera.x - hw || b.y - 120 > G.camera.y + hh || b.y + b.h < G.camera.y - hh) continue;
          if (this.ready(b)) this.drawPieces(ctx, b, true);
        }
        if (!this.on) return;
        const S = this.street;
        for (let i = 0; i < S.length; i++) {
          const [k, x, y, s] = S[i];
          if (Math.abs(x - G.camera.x) > hw || Math.abs(y - G.camera.y) > hh) continue;
          const im = this.im(k); if (!im) continue;
          const w = im.naturalWidth * s, h = im.naturalHeight * s;
          ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(x + 3, y, w * 0.32, w * 0.1, 0, 0, 7); ctx.fill();
          ctx.drawImage(im, Math.round(x - w / 2), Math.round(y - h), Math.round(w), Math.round(h));
        }
      }
    };
    City25.init();
    // (El interruptor #ciudad25d ya no existe: la ciudad 2.5D está siempre activa.)
