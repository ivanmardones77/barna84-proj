    /* ===== INTERIORES 2.5D (pack artístico 09) - con #ciudad25d =====
       Suelos, paredes y muebles vistos de frente. No cambia nada de la física ni de las acciones:
       la huella [x, y, w, h] de cada mueble sigue siendo la colisión y la zona de interacción; el dibujo
       se apoya en el frente de la huella (x + w/2, y + h) y crece hacia arriba.
       Muebles en vertical (más altos que anchos en planta), tragaperras, dianas, pantalla, plantas y la radio
       fuera del bar conservan su dibujo de siempre: el pack no trae esas vistas. */
    const Int9 = {
      base: 'assets/interior09/',
      img: {}, pat: {},
      FURN: { barra: 1, mesa: 1, billar: 1, maq: 1, cama: 1, arm: 1, mostr: 1, estante: 1, caja: 1, sofa: 1, gramola: 1, escen: 1, butacas: 1, celda: 1, puesto: 1, vitrina: 1 },
      // pared del fondo por tipo de local
      WALL: { safehouse: 'estuco', billar: 'madera_panel', corrupt_bar: 'madera_panel', tienda: 'ladrillo', market: 'ladrillo', pharmacy: 'azul_zocalo',
              bank: 'estuco', arcade: 'ladrillo', cabaret: 'madera_panel', pension: 'estuco', comisaria: 'azul_zocalo', cine: 'madera_panel', mercado: 'azul_zocalo', lonja: 'ladrillo' },
      on() { return typeof City25 !== 'undefined' && City25.on; },
      im(k) {
        let i = this.img[k];
        if (!i) { i = this.img[k] = new Image(); i.decoding = 'async'; i.src = (k.indexOf('p10/') === 0 ? 'assets/interior10/props/' + k.slice(4) : k.indexOf('c11/') === 0 ? 'assets/culture11/props/' + k.slice(4) : this.base + k) + '.webp'; }
        return i.complete && i.naturalWidth ? i : null;
      },
      floor(ctx, kind, W, H) {
        if (!this.on()) return false;
        const im = this.im('floors/' + kind); if (!im) return false;
        const p = this.pat['f' + kind] || (this.pat['f' + kind] = ctx.createPattern(im, 'repeat'));
        ctx.save(); ctx.scale(0.42, 0.42); ctx.fillStyle = p; ctx.fillRect(0, 0, W / 0.42 + 2, H / 0.42 + 2); ctx.restore();
        return true;
      },
      // pared del fondo: banda de 56 de alto sobre la sala, repetida en horizontal
      wall(ctx, type, W) {
        if (!this.on()) return;
        const k = this.WALL[type]; if (!k) return; const im = this.im('walls/' + k); if (!im) return;
        const s = 56 / im.naturalHeight, p = this.pat['w' + k] || (this.pat['w' + k] = ctx.createPattern(im, 'repeat-x'));
        ctx.save(); ctx.translate(-14, -56); ctx.scale(s, s); ctx.fillStyle = p; ctx.fillRect(0, 0, (W + 28) / s, im.naturalHeight); ctx.restore();
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-14, -4, W + 28, 4);           // rodapié / sombra contra el suelo
      },
      // pack 10: objetos que ocupan suelo (llevan colisión, sin acción)
      P10: { futbolin: 1, pinball: 1, banco_herramientas: 1, carro_herramientas: 1, gato_hidraulico: 1, neumaticos: 1, televisor_crt: 1 },
      // pack 11: muebles de cultura que ocupan suelo
      C11: { estanteria_vhs: 1, expositor_casetes: 1, expositor_vinilos: 1, expositor_revistas: 1, expositor_prensa: 1, perchero_ropa: 1, mesa_libros: 1, maquina_tabaco: 1, proyector_cine: 1 },
      // ¿qué dibujo del pack lleva este mueble? null = el de siempre
      sprite(k, it, type) {
        if (!this.on()) return null;
        this._t = type;
        if (it[4] > it[3] * 1.3) return null;                                           // vertical en planta: no hay vista lateral
        if (this.P10[k]) return this.im('p10/' + k);
        if (this.C11[k]) return this.im('c11/' + k);
        if (k === 'maq') return it[5] === '🕹' ? this.im('furniture/maq') : it[5] === '🎰' ? this.im('p10/tragaperras') : it[5] === '🎯' ? this.im('p10/diana') : null;
        if (k === 'radio') return type === 'corrupt_bar' ? this.im('furniture/gramola') : this.im('p10/radiocasete');
        if (k === 'planta') return this.im('p10/planta_monstera');
        if (k === 'mesa' && type === 'comisaria' && !it[7]) return this.im('p10/escritorio');
        // mostrador de tienda (con vitrina y caja registradora) solo en tiendas: en banco, comisaría y pensión, mesas de despacho;
        // en la nave del contrabando, banco de herramientas y armarios; en la lonja, vitrinas frigoríficas en vez de fruta
        if (k === 'mostr' && (type === 'bank' || type === 'comisaria' || type === 'pension')) return this.im('p10/escritorio');
        if (type === 'tienda' && k === 'mostr') return this.im('p10/banco_herramientas');
        if (type === 'tienda' && k === 'estante') return this.im('furniture/arm');
        if (type === 'lonja' && k === 'puesto') return this.im('furniture/vitrina');
        if (!this.FURN[k]) return null;
        return this.im('furniture/' + k);
      },
      // pack 10: objetos nuevos que se añaden a la sala al entrar (sin acción; no tapan puerta ni caminos)
      EXTRA: {
        arcade: [['pinball', 250, 30, 40, 46], ['futbolin', 200, 100, 100, 44]],
        corrupt_bar: [['futbolin', 360, 130, 100, 44], ['maquina_tabaco', 470, 262, 40, 30]],
        safehouse: [['banco_herramientas', 196, 112, 110, 40], ['carro_herramientas', 330, 104, 40, 36], ['gato_hidraulico', 400, 232, 60, 28], ['neumaticos', 470, 236, 60, 50]],
        tienda: [['estanteria_vhs', 380, 100, 90, 34], ['expositor_casetes', 90, 100, 60, 36]],
        market: [['expositor_vinilos', 40, 240, 100, 40], ['expositor_revistas', 480, 220, 40, 40]],
        mercado: [['mesa_libros', 50, 120, 100, 40], ['perchero_ropa', 400, 120, 110, 36]],
        pension: [['expositor_prensa', 80, 100, 50, 40]],
        cine: [['proyector_cine', 470, 250, 50, 40]]
      },
      extra(d, type) {
        this._done = new Set();                                                        // objetos sobre muebles: se recalculan en cada visita
        if (!this.on()) return;
        (this.EXTRA[type] || []).forEach(e => d.it.push([e[0], e[1], e[2], e[3], e[4], '', '', null]));
      },
      // objetos sobre un mueble: [mueble, posición a lo largo (0-1), objeto, alto]
      SURF: { corrupt_bar: [['barra', 0.88, 'televisor_crt', 36]],
              safehouse: [['mesa', 0.5, 'televisor_crt', 30], ['mesa', 0.14, 'c11:cinta_vhs', 12], ['estante', 0.3, 'c11:disco_vinilo', 16]],
              pension: [['mostr', 0.18, 'telefono_rotatorio', 20], ['mostr', 0.45, 'c11:cinta_casete', 10]],
              market: [['mostr', 0.2, 'c11:disco_vinilo', 18]],
              comisaria: [['mostr', 0.86, 'telefono_rotatorio', 20]] },
      // carteles y chapas en la pared del fondo: [cartel, posición (0-1), alto]
      POSTERS: { cine: [['cartel_cine', 0.26, 44], ['cartel_cine', 0.92, 44]], corrupt_bar: [['cartel_rock', 0.27, 42], ['chapa_refresco', 0.9, 34]],
                 cabaret: [['cartel_rock', 0.92, 42]], safehouse: [['cartel_rock', 0.92, 42]], mercado: [['chapa_refresco', 0.95, 32]],
                 arcade: [['carteles_arrancados', 0.9, 44]] },
      // en pared y techo: relojes, fluorescentes y lámparas sobre los billares
      CLOCK: { pension: 1, comisaria: 1, bank: 1, corrupt_bar: 1, pharmacy: 1 },
      TUBES: { tienda: 1, market: 1, comisaria: 1, mercado: 1, lonja: 1, pharmacy: 1, bank: 1 },
      decor(ctx, I) {
        if (!this.on()) return;
        if (I.b.type === 'cine') I.room.it.forEach(it => { if (it[0] !== 'pantalla') return; const [, x, y, w, h] = it, t = Game.tick;
          ctx.fillStyle = '#1c1917'; ctx.fillRect(x - 6, y - 40, w + 12, h + 46);                                        // marco
          const g = ctx.createLinearGradient(x, 0, x + w, 0), k = 0.75 + 0.25 * Math.sin(t * 7) * Math.sin(t * 2.3);
          g.addColorStop(0, `rgba(${170 * k | 0},${190 * k | 0},${220 * k | 0},1)`); g.addColorStop(0.5, `rgba(${235 * k | 0},${225 * k | 0},${200 * k | 0},1)`); g.addColorStop(1, `rgba(${160 * k | 0},${150 * k | 0},${190 * k | 0},1)`);
          ctx.fillStyle = g; ctx.fillRect(x, y - 34, w, h + 34);
          ctx.fillStyle = 'rgba(20,16,14,0.55)'; const sx = (t * 18) % (w + 80) - 40;                                   // siluetas de la película
          ctx.beginPath(); ctx.ellipse(x + sx, y + h - 6, 14, 22, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + w - sx * 0.7, y + h - 10, 18, 26, 0, 0, 7); ctx.fill();
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(200,210,255,0.06)';                 // haz del proyector
          ctx.beginPath(); ctx.moveTo(x + w * 0.4, y + h); ctx.lineTo(x + w * 0.6, y + h); ctx.lineTo(x + w * 0.56, 300); ctx.lineTo(x + w * 0.44, 300); ctx.closePath(); ctx.fill(); ctx.restore(); });
        const type = I.b.type, W = I.W, put = (k, cx, top, h) => { const im = this.im('p10/' + k); if (!im) return; const w = h * im.naturalWidth / im.naturalHeight; ctx.drawImage(im, Math.round(cx - w / 2), Math.round(top), Math.round(w), Math.round(h)); };
        if (this.TUBES[type]) { put('fluorescente', W * 0.18, -50, 18); put('fluorescente', W * 0.82, -50, 18); }
        if (this.CLOCK[type]) put('reloj_pared', W * 0.66, -44, 26);
        (this.POSTERS[type] || []).forEach(([k, f, h]) => { const im = this.im('c11/' + k); if (!im) return; const w = h * im.naturalWidth / im.naturalHeight;
          ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(Math.round(W * f - w / 2) + 2, -52 + 2, Math.round(w), h);
          ctx.drawImage(im, Math.round(W * f - w / 2), -52, Math.round(w), h); });
        I.room.it.forEach(it => { if (it[0] !== 'billar') return; const im = this.sprite('billar', it, type); const top = im ? this.box(it, im).y1 - this.box(it, im).dh : it[2];
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,230,150,0.10)'; ctx.beginPath(); ctx.ellipse(it[1] + it[3] / 2, top + 30, it[3] * 0.45, 26, 0, 0, 7); ctx.fill(); ctx.restore();
          put('lampara_billar', it[1] + it[3] / 2, top - 46, 40); });
      },
      // caja de dibujo (se calcula una vez por mueble)
      box(it, im) {
        if (it._b9 && it._b9.im === im) return it._b9;
        const [k, x, y, w, h] = it, ar = im.naturalHeight / im.naturalWidth, maxH = h + (k === 'butacas' ? 26 : 58);   // filas de butacas: bajas para que no se monten
        let dw = w, dh = w * ar, rep = 1;
        if (dh > maxH) {
          dh = maxH; dw = dh / ar;
          if (k === 'butacas' || k === 'puesto' || k === 'estante') rep = Math.max(1, Math.round(w / dw));   // módulos repetidos en fila
          if (rep > 1) dw = w / rep;
        }
        return (it._b9 = { im, dw, dh, rep, x0: x + w / 2 - dw * rep / 2, y1: y + h });
      },
      drawItem(ctx, it, im) {
        const b = this.box(it, im);
        ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(it[1] + it[3] / 2 + 3, b.y1 - 2, b.dw * b.rep * 0.48, 6, 0, 0, 7); ctx.fill();
        for (let i = 0; i < b.rep; i++) ctx.drawImage(im, Math.round(b.x0 + i * b.dw), Math.round(b.y1 - b.dh), Math.round(b.dw), Math.round(b.dh));
        this.surf(ctx, it, b);
      },
      // objetos colocados encima del mueble (solo el primer mueble de ese tipo en la sala)
      surf(ctx, it, b) {
        (this.SURF[this._t] || []).forEach(([host, f, k, h]) => {
          if (host !== it[0] || it._surf === false) return;
          if (it._surf === undefined) { const key = this._t + host; it._surf = !this._done.has(key); this._done.add(key); }
          if (!it._surf) return;
          const p = k.indexOf('c11:') === 0 ? this.im('c11/' + k.slice(4)) : this.im('p10/' + k); if (!p) return; const w = h * p.naturalWidth / p.naturalHeight, cx = b.x0 + b.dw * b.rep * f;
          ctx.drawImage(p, Math.round(cx - w / 2), Math.round(b.y1 - b.dh * 0.6 - h), Math.round(w), Math.round(h));
        });
      },
      // Después de pintar a la gente: los muebles que están delante de alguien se vuelven a pintar encima
      front(ctx, I) {
        if (!this.on()) return;
        const people = [I.P].concat(I.npcs || []), type = I.b.type;
        I.room.it.forEach(it => {
          const im = this.sprite(it[0], it, type); if (!im) return; const b = this.box(it, im);
          const x0 = b.x0 - 8, x1 = b.x0 + b.dw * b.rep + 8, top = b.y1 - b.dh;
          if (people.some(p => p.y < b.y1 - 2 && p.y + 10 > top && p.x > x0 && p.x < x1)) {
            for (let i = 0; i < b.rep; i++) ctx.drawImage(im, Math.round(b.x0 + i * b.dw), Math.round(b.y1 - b.dh), Math.round(b.dw), Math.round(b.dh));
            this.surf(ctx, it, b);
          }
        });
      }
    };
