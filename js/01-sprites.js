try { Object.keys(localStorage).forEach(k => { if (k.startsWith('nb3_')) localStorage.removeItem(k); }); } catch (e) {} // sin subida de gráficos: se borran importaciones antiguas
    /**
     * ============================================================================
     * 1. 16-BIT SPRITE ATLAS + 5-SHEET NANO BANANA 3 STUDIO + .JSON PACK EXPORT
     * ============================================================================
     */
    const DEFAULT_ART = {"seat1430_red": {"u": "assets/art/seat1430_red.webp", "lw": 59.3, "lh": 27.0}, "horizon_zeta": {"u": "assets/art/horizon_zeta.webp", "lw": 54.5, "lh": 26.0}, "vespino": {"u": "assets/art/vespino.webp", "lw": 39.2, "lh": 17.0}, "avia": {"u": "assets/art/avia.webp", "lw": 59.7, "lh": 30.5}, "seat1430_blue": {"u": "assets/art/seat1430_blue.webp", "lw": 59.3, "lh": 27.0}, "seat1430_yellow": {"u": "assets/art/seat1430_yellow.webp", "lw": 59.3, "lh": 27.0}, "r5copa": {"u": "assets/art/r5copa.webp", "lw": 52.6, "lh": 27.0}, "dyane6": {"u": "assets/art/dyane6.webp", "lw": 56.5, "lh": 24.5}, "santana": {"u": "assets/art/santana.webp", "lw": 56.9, "lh": 27.0}, "lechera": {"u": "assets/art/lechera.webp", "lw": 61.2, "lh": 30.5}, "taxi": {"u": "assets/art/taxi.webp", "lw": 59.3, "lh": 27.0}, "familiar": {"u": "assets/art/familiar.webp", "lw": 47.5, "lh": 23.5}, "ambulancia": {"u": "assets/art/ambulancia.webp", "lw": 57.8, "lh": 27.0}, "blindado": {"u": "assets/art/blindado.webp", "lw": 61.2, "lh": 30.5}, "derbi": {"u": "assets/art/derbi.webp", "lw": 42.3, "lh": 17.5}, "bultaco": {"u": "assets/art/bultaco.webp", "lw": 44.5, "lh": 19.5}, "moto_poli": {"u": "assets/art/moto_poli.webp", "lw": 42.7, "lh": 18.0}, "montesa": {"u": "assets/art/montesa.webp", "lw": 44.6, "lh": 20.0}, "char_quinqui_0": {"u": "assets/art/char_quinqui_0.webp", "lw": 38.0, "lh": 38.0}, "char_quinqui_1": {"u": "assets/art/char_quinqui_1.webp", "lw": 38.0, "lh": 38.0}, "char_quinqui_2": {"u": "assets/art/char_quinqui_2.webp", "lw": 38.0, "lh": 38.0}, "char_quinqui_3": {"u": "assets/art/char_quinqui_3.webp", "lw": 38.0, "lh": 38.0}, "char_rival_0": {"u": "assets/art/char_rival_0.webp", "lw": 38.0, "lh": 38.0}, "char_rival_1": {"u": "assets/art/char_rival_1.webp", "lw": 38.0, "lh": 38.0}, "char_rival_2": {"u": "assets/art/char_rival_2.webp", "lw": 38.0, "lh": 38.0}, "char_rival_3": {"u": "assets/art/char_rival_3.webp", "lw": 38.0, "lh": 38.0}, "char_police_0": {"u": "assets/art/char_police_0.webp", "lw": 38.0, "lh": 38.0}, "char_police_1": {"u": "assets/art/char_police_1.webp", "lw": 38.0, "lh": 38.0}, "char_police_2": {"u": "assets/art/char_police_2.webp", "lw": 38.0, "lh": 38.0}, "char_police_3": {"u": "assets/art/char_police_3.webp", "lw": 38.0, "lh": 38.0}, "char_civil_0": {"u": "assets/art/char_civil_0.webp", "lw": 38.0, "lh": 38.0}, "char_civil_1": {"u": "assets/art/char_civil_1.webp", "lw": 38.0, "lh": 38.0}, "char_civil_2": {"u": "assets/art/char_civil_2.webp", "lw": 38.0, "lh": 38.0}, "char_civil_3": {"u": "assets/art/char_civil_3.webp", "lw": 38.0, "lh": 38.0}, "item_chain": {"u": "assets/art/item_chain.webp", "lw": 30, "lh": 20.0}, "item_navaja": {"u": "assets/art/item_navaja.webp", "lw": 28, "lh": 5.5}, "item_shotgun": {"u": "assets/art/item_shotgun.webp", "lw": 36, "lh": 12.0}, "item_molotov": {"u": "assets/art/item_molotov.webp", "lw": 28, "lh": 19.5}, "item_cash": {"u": "assets/art/item_cash.webp", "lw": 28, "lh": 17.0}, "item_litrona": {"u": "assets/art/item_litrona.webp", "lw": 30, "lh": 10.5}, "item_spray": {"u": "assets/art/item_spray.webp", "lw": 26, "lh": 10.0}, "item_radio": {"u": "assets/art/item_radio.webp", "lw": 30, "lh": 21.0}, "roof_barchato": {"u": "assets/art/roof_barchato.webp", "lw": 480, "lh": 391}, "roof_taller": {"u": "assets/art/roof_taller.webp", "lw": 480, "lh": 303}, "roof_bloques": {"u": "assets/art/roof_bloques.webp", "lw": 480, "lh": 343}, "roof_comisaria": {"u": "assets/art/roof_comisaria.webp", "lw": 480, "lh": 304}, "tile_road_v": {"u": "assets/art/tile_road_v.webp", "lw": 96, "lh": 96}, "tile_descampado": {"u": "assets/art/tile_descampado.webp", "lw": 96, "lh": 96}, "tile_crosswalk": {"u": "assets/art/tile_crosswalk.webp", "lw": 96, "lh": 96}, "tile_panot": {"u": "assets/art/tile_panot.webp", "lw": 96, "lh": 96}, "prop_booth": {"u": "assets/art/prop_booth.webp", "lw": 34, "lh": 42.5}, "prop_dumpster_0": {"u": "assets/art/prop_dumpster_0.webp", "lw": 42, "lh": 38.0}, "prop_dumpster_1": {"u": "assets/art/prop_dumpster_1.webp", "lw": 48, "lh": 49.0}, "prop_dumpster_2": {"u": "assets/art/prop_dumpster_2.webp", "lw": 52, "lh": 49.5}, "prop_barrier": {"u": "assets/art/prop_barrier.webp", "lw": 44, "lh": 15.5}, "prop_cone": {"u": "assets/art/prop_cone.webp", "lw": 16, "lh": 18.0}, "prop_streetlight": {"u": "assets/art/prop_streetlight.webp", "lw": 24, "lh": 53.0}, "prop_kiosk": {"u": "assets/art/prop_kiosk.webp", "lw": 68, "lh": 64.5}, "roof_pharmacy": {"u": "assets/art/roof_pharmacy.webp", "lw": 480, "lh": 377}, "roof_billar": {"u": "assets/art/roof_billar.webp", "lw": 480, "lh": 304}, "roof_bank": {"u": "assets/art/roof_bank.webp", "lw": 480, "lh": 321}, "roof_safehouse": {"u": "assets/art/roof_safehouse.webp", "lw": 480, "lh": 359}};
    const TW = (t) => t.lw || t.width, TH = (t) => t.lh || t.height;
    // Giro suave + animación de paso procedural a partir del sprite idle (sprite mira a +x)
    function drawPerson(ctx, tex, o, moving, after) {
      let d = o.angle - (o.ra === undefined ? o.angle : o.ra);
      d = Math.atan2(Math.sin(d), Math.cos(d));
      o.ra = (o.ra === undefined ? o.angle : o.ra) + d * 0.28;
      const w = TW(tex), h = TH(tex);
      const ph = (o.walkPhase || 0) * 2.4;
      const sn = moving ? Math.sin(ph) : 0, ab = Math.abs(sn);
      o.gait = (o.gait || 0) + ((moving ? 1 : 0) - (o.gait || 0)) * 0.25;
      ctx.save();
      ctx.translate(o.x, o.y);
      ctx.rotate(o.ra + sn * 0.07 * o.gait);
      ctx.scale(1 + ab * 0.05 * o.gait, 1 - ab * 0.04 * o.gait);
      if (tex.lw && o.gait > 0.05) {
        const W = tex.width, H = tex.height, cut = Math.round(W * 0.32), k = W / w;
        const sw = sn * 1.7 * o.gait;
        const fx = -w / 2 + (W - cut) / k;
        ctx.drawImage(tex, 0, 0, W - cut, H, -w / 2, -h / 2, (W - cut) / k, h);
        ctx.drawImage(tex, W - cut, 0, cut, H / 2, fx + sw, -h / 2, cut / k, h / 2);
        ctx.drawImage(tex, W - cut, H / 2, cut, H / 2, fx - sw, 0, cut / k, h / 2);
      } else {
        ctx.drawImage(tex, -w / 2, -h / 2, w, h);
      }
      if (after) after(ctx, w, h);
      ctx.restore();
    }
    const hex2rgb = (hx) => {
      let h = (hx || '#ffffff').replace('#', '');
      if (h.length === 3) h = h.split('').map(c => c + c).join('');
      const n = parseInt(h, 16) || 0xffffff;
      return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
    };
    try { document.getElementById('hudCashIcon').src = DEFAULT_ART.item_cash.u; } catch (e) {}

    const SpriteAtlas = {
      tex: {},
      hasCustomGround: false,
      hasCustomRoofs: false,
      hasCustomChars: false,

      makeCanvas(w, h, fn) {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        fn(ctx, w, h);
        return c;
      },

      init() {
        // Sheet 1 Fallbacks: 1980s Spanish Vehicles
        this.tex.seat1430_red = this.drawCar('#dc2626', '#18181b', '#f8fafc', 'muscle');
        this.tex.seat1430_blue = this.drawCar('#2563eb', '#18181b', '#f8fafc', 'muscle');
        this.tex.seat1430_yellow = this.drawCar('#eab308', '#18181b', '#18181b', 'muscle');
        this.tex.r5copa = this.drawCar('#0284c7', '#0f172a', '#fde047', 'compact');
        this.tex.dyane6 = this.drawCar('#d6c7a9', '#44403c', '#a8a29e', 'classic');
        this.tex.avia = this.drawCar('#3d5a45', '#1e293b', '#9a3412', 'van');
        this.tex.panda_urbana = this.drawPandaPolice();
        this.tex.horizon_zeta = this.drawZetaPolice();
        this.tex.vespino = this.drawMoped('#facc15');

        // Sheet 3 Fallbacks: Seamless Ground Tileset
        this.tex.tile_road_v = this.makeCanvas(96, 96, (ctx) => {
          ctx.fillStyle = '#2d2e32';
          ctx.fillRect(0, 0, 96, 96);
          ctx.fillStyle = '#232428';
          ctx.fillRect(14, 22, 16, 12);
          ctx.fillRect(62, 64, 18, 14);
          ctx.fillStyle = '#d4d4d8';
          ctx.fillRect(46, 8, 4, 26);
          ctx.fillRect(46, 56, 4, 26);
        });
        this.tex.tile_road_h = this.rotateCanvas90(this.tex.tile_road_v);

        this.tex.tile_panot = this.makeCanvas(96, 96, (ctx) => {
          ctx.fillStyle = '#686460';
          ctx.fillRect(0, 0, 96, 96);
          for (let gx = 0; gx < 96; gx += 24) {
            for (let gy = 0; gy < 96; gy += 24) {
              ctx.strokeStyle = '#47433f';
              ctx.lineWidth = 1;
              ctx.strokeRect(gx + 0.5, gy + 0.5, 23, 23);
              ctx.fillStyle = '#524e4a';
              ctx.fillRect(gx + 10, gy + 10, 4, 4);
              ctx.fillRect(gx + 6, gy + 6, 4, 4);
              ctx.fillRect(gx + 14, gy + 6, 4, 4);
              ctx.fillRect(gx + 6, gy + 14, 4, 4);
              ctx.fillRect(gx + 14, gy + 14, 4, 4);
            }
          }
        });

        this.tex.tile_descampado = this.makeCanvas(96, 96, (ctx) => {
          ctx.fillStyle = '#7c5338';
          ctx.fillRect(0, 0, 96, 96);
          ctx.fillStyle = '#634029';
          ctx.fillRect(12, 18, 22, 14);
          ctx.fillRect(54, 60, 26, 16);
          ctx.fillStyle = '#8c6d3f';
          ctx.fillRect(18, 70, 6, 4);
          ctx.fillRect(72, 20, 8, 4);
        });

        this.tex.tile_crosswalk = this.makeCanvas(96, 96, (ctx) => {
          ctx.fillStyle = '#2d2e32';
          ctx.fillRect(0, 0, 96, 96);
          ctx.fillStyle = '#d4d4d8';
          for (let y = 10; y < 86; y += 16) ctx.fillRect(18, y, 60, 8);
          ctx.fillStyle = '#3f3f46';
          ctx.beginPath();
          ctx.arc(76, 68, 10, 0, Math.PI * 2);
          ctx.fill();
        });

        // Sheet 4 Fallbacks: Urban Props
        this.tex.prop_booth = this.makeCanvas(28, 36, (ctx) => {
          ctx.fillStyle = '#1d4ed8';
          ctx.fillRect(2, 2, 24, 32);
          ctx.fillStyle = '#60a5fa';
          ctx.fillRect(5, 5, 18, 12);
          ctx.fillStyle = '#facc15';
          ctx.fillRect(6, 19, 16, 3);
        });

        this.tex.prop_dumpster_0 = this.makeCanvas(36, 26, (ctx) => {
          ctx.fillStyle = '#166534';
          ctx.fillRect(2, 2, 32, 22);
          ctx.strokeStyle = '#052e16';
          ctx.lineWidth = 2;
          ctx.strokeRect(2, 2, 32, 22);
          ctx.fillStyle = '#14532d';
          ctx.fillRect(4, 12, 28, 2);
        });
        this.tex.prop_dumpster_1 = this.tex.prop_dumpster_0;
        this.tex.prop_dumpster_2 = this.tex.prop_dumpster_0;

        this.tex.prop_barrier = this.makeCanvas(36, 16, (ctx) => {
          ctx.fillStyle = '#f97316';
          ctx.fillRect(2, 4, 32, 8);
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(8, 4, 6, 8);
          ctx.fillRect(22, 4, 6, 8);
        });

        this.tex.prop_cone = this.makeCanvas(14, 14, (ctx) => {
          ctx.fillStyle = '#ea580c';
          ctx.beginPath();
          ctx.arc(7, 7, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.arc(7, 7, 3, 0, Math.PI * 2);
          ctx.fill();
        });

        this.tex.prop_streetlight = this.makeCanvas(20, 38, (ctx) => {
          ctx.fillStyle = '#a16207';
          ctx.fillRect(8, 4, 4, 24);
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(10, 28, 6, 0, Math.PI * 2);
          ctx.fill();
        });

        this.tex.prop_kiosk = this.makeCanvas(58, 58, (ctx) => {
          ctx.fillStyle = '#15803d';
          ctx.beginPath();
          ctx.arc(29, 29, 26, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#052e16';
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.fillStyle = '#166534';
          ctx.beginPath();
          ctx.arc(29, 29, 10, 0, Math.PI * 2);
          ctx.fill();
        });

        // Sheet 5 Fallbacks: Animated Character Frames
        const charPalettes = [
          { key: 'quinqui', jacket: '#18181b', pants: '#2563eb', skin: '#fed7aa', hair: '#291d16' },
          { key: 'rival', jacket: '#dc2626', pants: '#b91c1c', skin: '#fdba74', hair: '#1c1917' },
          { key: 'police', jacket: '#5c4033', pants: '#4a3222', skin: '#fed7aa', hair: '#3f2a1d' },
          { key: 'civil', jacket: '#a8a29e', pants: '#44403c', skin: '#fed7aa', hair: '#573d28' }
        ];
        charPalettes.forEach(cp => {
          for (let f = 0; f < 4; f++) {
            this.tex[`char_${cp.key}_${f}`] = this.drawPersonFrame(cp.jacket, cp.pants, cp.skin, cp.hair, f);
          }
        });

        this.loadDefaultArt().then(() => { if (typeof CharArt !== 'undefined') CharArt.captureDefaults(); this.restoreSavedSprites(); });
      },

      loadDefaultArt() {
        const jobs = Object.keys(DEFAULT_ART).map(key => new Promise(res => {
          const a = DEFAULT_ART[key];
          const img = new Image();
          img.onload = () => {
            const c = document.createElement('canvas');
            c.width = img.width; c.height = img.height;
            const cx = c.getContext('2d'); cx.drawImage(img, 0, 0);
            c.lw = a.lw; c.lh = a.lh;
            this.tex[key] = c;
            if (key === 'tile_road_v') { const r = this.rotateCanvas90(c); r.lw = a.lw; r.lh = a.lh; this.tex.tile_road_h = r; }
            res();
          };
          img.onerror = () => res();
          img.src = a.u;
        }));
        return Promise.all(jobs).then(() => {
          this.hasCustomGround = true; this.hasCustomRoofs = true; this.hasCustomChars = true;
        });
      },

      rotateCanvas90(src) {
        const c = document.createElement('canvas');
        c.width = src.height;
        c.height = src.width;
        const ctx = c.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        ctx.translate(c.width / 2, c.height / 2);
        ctx.rotate(Math.PI / 2);
        ctx.drawImage(src, -src.width / 2, -src.height / 2);
        return c;
      },

      drawCar(body, trim, stripe, style) {
        return this.makeCanvas(58, 29, (ctx, w, h) => {
          ctx.fillStyle = 'rgba(0,0,0,0.45)';
          ctx.fillRect(2, 3, w - 2, h - 2);
          ctx.fillStyle = '#09090b';
          ctx.fillRect(1, 2, w - 3, h - 4);
          ctx.fillStyle = body;
          ctx.fillRect(2, 3, w - 5, h - 6);
          if (style === 'muscle') {
            ctx.fillStyle = trim;
            ctx.fillRect(w - 19, 5, 13, 3);
            ctx.fillRect(w - 19, h - 8, 13, 3);
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(14, 5, 22, h - 10);
            ctx.fillStyle = '#64748b';
            ctx.fillRect(31, 6, 4, h - 12);
            ctx.fillStyle = body;
            ctx.fillRect(17, 6, 13, h - 12);
          } else if (style === 'van') {
            ctx.fillStyle = '#2c4233';
            ctx.fillRect(5, 5, w - 16, h - 10);
            ctx.fillStyle = '#64748b';
            ctx.fillRect(w - 13, 5, 6, h - 10);
          } else {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(12, 5, 22, h - 10);
            ctx.fillStyle = body;
            ctx.fillRect(16, 6, 13, h - 12);
          }
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(w - 4, 4, 2, 4);
          ctx.fillRect(w - 4, h - 8, 2, 4);
          ctx.fillStyle = '#dc2626';
          ctx.fillRect(2, 4, 2, 4);
          ctx.fillRect(2, h - 8, 2, 4);
        });
      },

      drawPandaPolice() {
        return this.makeCanvas(48, 26, (ctx, w, h) => {
          ctx.fillStyle = '#09090b';
          ctx.fillRect(1, 2, w - 2, h - 4);
          ctx.fillStyle = '#1e3a8a';
          ctx.fillRect(2, 3, w - 4, h - 6);
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(12, 3, 20, h - 6);
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(21, 8, 4, h - 16);
        });
      },

      drawZetaPolice() {
        return this.makeCanvas(58, 29, (ctx, w, h) => {
          ctx.fillStyle = '#09090b';
          ctx.fillRect(1, 2, w - 2, h - 4);
          ctx.fillStyle = '#1e3a8a';
          ctx.fillRect(2, 3, w - 4, h - 6);
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(13, 3, 24, h - 6);
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(15, 5, 20, h - 10);
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(18, 6, 12, h - 12);
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(23, 7, 4, h - 14);
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(w - 4, 4, 2, 4);
          ctx.fillRect(w - 4, h - 8, 2, 4);
        });
      },

      drawMoped(color) {
        return this.makeCanvas(38, 18, (ctx, w, h) => {
          ctx.fillStyle = '#18181b';
          ctx.fillRect(3, 7, 9, 4);
          ctx.fillRect(w - 11, 7, 9, 4);
          ctx.fillStyle = color;
          ctx.fillRect(7, 6, w - 13, 6);
          ctx.fillStyle = '#09090b';
          ctx.fillRect(10, 6, 10, 6);
          ctx.fillStyle = '#d4d4d8';
          ctx.fillRect(w - 13, 2, 3, h - 4);
        });
      },

      drawPersonFrame(jacket, pants, skin, hair, frame) {
        return this.makeCanvas(28, 28, (ctx) => {
          const swing = frame === 1 ? 3 : (frame === 3 ? -3 : 0);
          ctx.fillStyle = pants;
          ctx.fillRect(11 + swing, 7, 6, 4);
          ctx.fillRect(11 - swing, 17, 6, 4);
          ctx.fillStyle = '#09090b';
          ctx.fillRect(8, 5, 12, 18);
          ctx.fillStyle = jacket;
          ctx.fillRect(9, 6, 10, 16);
          ctx.fillStyle = skin;
          ctx.fillRect(14 + swing, 4, 4, 3);
          ctx.fillRect(14 - swing, 21, 4, 3);
          ctx.fillStyle = skin;
          ctx.fillRect(11, 9, 8, 10);
          ctx.fillStyle = hair;
          ctx.fillRect(9, 9, 7, 10);
        });
      },

      processChromaKeyAndTrim(sourceCanvas, targetW, targetH, keepAspect = false) {
        const sw = sourceCanvas.width;
        const sh = sourceCanvas.height;
        const sctx = sourceCanvas.getContext('2d');
        const imgData = sctx.getImageData(0, 0, sw, sh);
        const data = imgData.data;

        let minX = sw, minY = sh, maxX = -1, maxY = -1;

        for (let y = 0; y < sh; y++) {
          for (let x = 0; x < sw; x++) {
            const idx = (y * sw + x) * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];

            const rbMin = Math.min(r, b);
            const rbAvg = (r + b) * 0.5;
            const magentaStrength = rbMin - g;

            if (magentaStrength > 68 && Math.abs(r - b) < 85 && rbAvg > 125) {
              data[idx + 3] = 0;
            } else if (magentaStrength > 34 && Math.abs(r - b) < 85 && rbAvg > 105) {
              const alphaFactor = Math.max(0, Math.min(1, (68 - magentaStrength) / 34));
              data[idx + 3] = Math.round(data[idx + 3] * alphaFactor);
              data[idx] = Math.min(r, g + 22);
              data[idx + 2] = Math.min(b, g + 22);
              if (data[idx + 3] > 30) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
              }
            } else {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }
        sctx.putImageData(imgData, 0, 0);

        if (maxX < minX || maxY < minY) {
          minX = 0; minY = 0; maxX = sw - 1; maxY = sh - 1;
        }

        const cropW = maxX - minX + 1;
        const cropH = maxY - minY + 1;
        let outW = targetW;
        let outH = targetH;
        if (keepAspect) {
          const scale = Math.min(targetW / cropW, targetH / cropH);
          outW = Math.max(8, Math.round(cropW * scale));
          outH = Math.max(8, Math.round(cropH * scale));
        }

        const out = document.createElement('canvas');
        out.width = outW;
        out.height = outH;
        const octx = out.getContext('2d');
        octx.imageSmoothingEnabled = false;
        octx.drawImage(sourceCanvas, minX, minY, cropW, cropH, 0, 0, outW, outH);
        return out;
      },

      saveCanvasStorage(key, canvas) {
        try { localStorage.setItem('nb3_v2_' + key, canvas.toDataURL('image/png')); } catch (e) {}
      },

      loadImageFile(file, callback) {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          const img = new Image();
          img.onload = () => callback(img);
          img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
      },

      importVehicles2x2(file) {
        this.loadImageFile(file, (img) => {
          const hw = Math.floor(img.width / 2);
          const hh = Math.floor(img.height / 2);
          const quads = [
            { key: 'seat1430_red', qx: 0, qy: 0, w: 60, h: 30 },
            { key: 'horizon_zeta', qx: hw, qy: 0, w: 60, h: 30 },
            { key: 'vespino', qx: 0, qy: hh, w: 40, h: 20 },
            { key: 'avia', qx: hw, qy: hh, w: 68, h: 34 }
          ];
          quads.forEach(q => {
            const raw = this.makeCanvas(hw, hh, (ctx) => ctx.drawImage(img, q.qx, q.qy, hw, hh, 0, 0, hw, hh));
            const processed = this.processChromaKeyAndTrim(raw, q.w, q.h, false);
            this.tex[q.key] = processed;
            this.saveCanvasStorage(q.key, processed);
          });
          if (typeof Game !== 'undefined' && Game.vehicles) {
            Game.vehicles.forEach(v => {
              if (v.specKey === 'seat1430' && !v.repainted) v.sprite = 'seat1430_red';
              if (v.specKey === 'zeta') v.sprite = 'horizon_zeta';
              if (v.specKey === 'vespino') v.sprite = 'vespino';
              if (v.specKey === 'avia') v.sprite = 'avia';
            });
          }
          renderNB3Previews();
          showToast('🚗 ¡Hoja 1 (Vehículos 2x2) cargada!');
        });
      },

      importBuildings2x2(file) {
        this.loadImageFile(file, (img) => {
          const hw = Math.floor(img.width / 2);
          const hh = Math.floor(img.height / 2);
          const quads = [
            { key: 'roof_pharmacy', qx: 0, qy: 0, w: 340, h: 280 },
            { key: 'roof_billar', qx: hw, qy: 0, w: 460, h: 280 },
            { key: 'roof_bank', qx: 0, qy: hh, w: 460, h: 280 },
            { key: 'roof_safehouse', qx: hw, qy: hh, w: 340, h: 280 }
          ];
          quads.forEach(q => {
            const raw = this.makeCanvas(hw, hh, (ctx) => ctx.drawImage(img, q.qx, q.qy, hw, hh, 0, 0, hw, hh));
            const processed = this.processChromaKeyAndTrim(raw, q.w, q.h, false);
            this.tex[q.key] = processed;
            this.saveCanvasStorage(q.key, processed);
          });
          this.hasCustomRoofs = true;
          renderNB3Previews();
          showToast('🏢 ¡Hoja 2 (Tejados 2x2) integrada!');
        });
      },

      importGround2x2(file) {
        this.loadImageFile(file, (img) => {
          const hw = Math.floor(img.width / 2);
          const hh = Math.floor(img.height / 2);
          const quads = [
            { key: 'tile_road_v', qx: 0, qy: 0 },
            { key: 'tile_panot', qx: hw, qy: 0 },
            { key: 'tile_descampado', qx: 0, qy: hh },
            { key: 'tile_crosswalk', qx: hw, qy: hh }
          ];
          quads.forEach(q => {
            const tile = this.makeCanvas(128, 128, (ctx) => {
              ctx.drawImage(img, q.qx + 2, q.qy + 2, hw - 4, hh - 4, 0, 0, 128, 128);
            });
            this.tex[q.key] = tile;
            this.saveCanvasStorage(q.key, tile);
          });
          this.tex.tile_road_h = this.rotateCanvas90(this.tex.tile_road_v);
          this.hasCustomGround = true;
          renderNB3Previews();
          showToast('🛣️ ¡Hoja 3 (Asfalto, Panot y Descampado) aplicada!');
        });
      },

      importPropsSheet(file) {
        this.loadImageFile(file, (img) => {
          const W = img.width;
          const H = img.height;
          const regions = [
            { key: 'prop_booth', rx: 0, ry: 0, rw: 0.21, rh: 0.48, tw: 34, th: 44 },
            { key: 'prop_dumpster_0', rx: 0.40, ry: 0, rw: 0.19, rh: 0.48, tw: 42, th: 32 },
            { key: 'prop_dumpster_1', rx: 0.59, ry: 0, rw: 0.19, rh: 0.48, tw: 46, th: 36 },
            { key: 'prop_dumpster_2', rx: 0.78, ry: 0, rw: 0.22, rh: 0.48, tw: 48, th: 38 },
            { key: 'prop_barrier', rx: 0.02, ry: 0.50, rw: 0.20, rh: 0.24, tw: 44, th: 20 },
            { key: 'prop_cone', rx: 0.22, ry: 0.50, rw: 0.10, rh: 0.24, tw: 16, th: 16 },
            { key: 'prop_streetlight', rx: 0.41, ry: 0.48, rw: 0.13, rh: 0.50, tw: 24, th: 44 },
            { key: 'prop_kiosk', rx: 0.66, ry: 0.48, rw: 0.34, rh: 0.52, tw: 68, th: 68 }
          ];
          regions.forEach(reg => {
            const sx = Math.floor(reg.rx * W);
            const sy = Math.floor(reg.ry * H);
            const sw = Math.floor(reg.rw * W);
            const sh = Math.floor(reg.rh * H);
            const raw = this.makeCanvas(sw, sh, (ctx) => ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh));
            const processed = this.processChromaKeyAndTrim(raw, reg.tw, reg.th, true);
            this.tex[reg.key] = processed;
            this.saveCanvasStorage(reg.key, processed);
          });
          renderNB3Previews();
          showToast('☎️ ¡Hoja 4 (Mobiliario Urbano) cargada!');
        });
      },

      importChars4x4(file) {
        this.loadImageFile(file, (img) => {
          const cw = Math.floor(img.width / 4);
          const ch = Math.floor(img.height / 4);
          const roles = ['quinqui', 'rival', 'police', 'civil'];
          roles.forEach((role, rowIdx) => {
            for (let colIdx = 0; colIdx < 4; colIdx++) {
              const raw = this.makeCanvas(cw, ch, (ctx) => {
                ctx.drawImage(img, colIdx * cw, rowIdx * ch, cw, ch, 0, 0, cw, ch);
              });
              const processed = this.processChromaKeyAndTrim(raw, 34, 34, true);
              const key = `char_${role}_${colIdx}`;
              this.tex[key] = processed;
              this.saveCanvasStorage(key, processed);
            }
          });
          this.hasCustomChars = true;
          renderNB3Previews();
          showToast('🏃 ¡Hoja 5 (4x4 Personajes Animados) cargada!');
        });
      },

      importPortrait(charId, file) {
        this.loadImageFile(file, (img) => {
          const c = this.makeCanvas(220, 280, (ctx) => ctx.drawImage(img, 0, 0, 220, 280));
          try { localStorage.setItem('nb3_portrait_' + charId, c.toDataURL('image/jpeg', 0.86)); } catch (e) {}
          renderCharCards();
          if (typeof Game !== 'undefined' && Game.updateHud) Game.updateHud();
          showToast('📷 ¡Retrato arcade guardado!');
        });
      },

      exportGamePackJSON() {
        const pack = {
          version: 'barna84_v3',
          exportedAt: new Date().toISOString(),
          sprites: {},
          portraits: {},
          saveData: typeof Game !== 'undefined' && Game.player ? {
            charIdx: Game.player.charIdx,
            pelas: Game.player.pelas,
            armor: Game.player.armor,
            ammo: Game.player.ammo,
            respect: Game.player.respect,
            statPoints: Game.player.statPoints,
            campaignStep: Game.campaignStep,
            conqueredCorners: Game.turfCorners ? Game.turfCorners.filter(c => c.conquered).map(c => c.id) : [],
            protagonists: PROTAGONISTS.map(p => ({ id: p.id, stats: p.stats, maxHp: p.maxHp }))
          } : null
        };

        try {
          Object.keys(localStorage).forEach(k => {
            if (k.startsWith('nb3_v2_')) pack.sprites[k.replace('nb3_v2_', '')] = localStorage.getItem(k);
            if (k.startsWith('nb3_portrait_')) pack.portraits[k.replace('nb3_portrait_', '')] = localStorage.getItem(k);
          });
        } catch (e) {}

        const blob = new Blob([JSON.stringify(pack)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'barna84_pack_nb3.json';
        a.click();
        URL.revokeObjectURL(url);
        showToast('📦 Pack de Juego (.json) descargado');
      },

      importGamePackJSON(file) {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          try {
            const pack = JSON.parse(ev.target.result);
            if (pack.sprites) {
              Object.keys(pack.sprites).forEach(key => {
                try { localStorage.setItem('nb3_v2_' + key, pack.sprites[key]); } catch (e) {}
              });
            }
            if (pack.portraits) {
              Object.keys(pack.portraits).forEach(cid => {
                try { localStorage.setItem('nb3_portrait_' + cid, pack.portraits[cid]); } catch (e) {}
              });
            }
            this.restoreSavedSprites();
            if (pack.saveData && typeof Game !== 'undefined') {
              if (pack.saveData.protagonists) {
                pack.saveData.protagonists.forEach(savedP => {
                  const p = PROTAGONISTS.find(x => x.id === savedP.id);
                  if (p) { p.stats = savedP.stats; p.maxHp = savedP.maxHp; }
                });
              }
              if (typeof pack.saveData.pelas === 'number') {
                Game.player.pelas = pack.saveData.pelas;
                Game.player.armor = pack.saveData.armor || 50;
                if (pack.saveData.ammo) Game.player.ammo = pack.saveData.ammo;
                if (typeof pack.saveData.respect === 'number') Game.player.respect = pack.saveData.respect;
                if (typeof pack.saveData.statPoints === 'number') Game.player.statPoints = pack.saveData.statPoints;
                if (typeof pack.saveData.campaignStep === 'number') Game.campaignStep = pack.saveData.campaignStep;
                if (pack.saveData.conqueredCorners && Game.turfCorners) {
                  Game.turfCorners.forEach(tc => {
                    if (pack.saveData.conqueredCorners.includes(tc.id)) tc.conquered = true;
                  });
                }
                Game.updateHud();
              }
            }
            setTimeout(() => {
              renderCharCards();
              renderNB3Previews();
              showToast('📥 ¡Pack de Juego (.json) restaurado por completo!');
            }, 120);
          } catch (err) {
            showToast('❌ Archivo .json inválido');
          }
        };
        reader.readAsText(file);
      },

      restoreSavedSprites() {
        const allKeys = [
          'seat1430_red', 'horizon_zeta', 'vespino', 'avia',
          'roof_pharmacy', 'roof_billar', 'roof_bank', 'roof_safehouse',
          'tile_road_v', 'tile_panot', 'tile_descampado', 'tile_crosswalk',
          'roof_barchato', 'roof_taller', 'roof_bloques', 'roof_comisaria',
          'prop_booth', 'prop_dumpster_0', 'prop_dumpster_1', 'prop_dumpster_2',
          'prop_barrier', 'prop_cone', 'prop_streetlight', 'prop_kiosk',
          'char_quinqui_0', 'char_quinqui_1', 'char_quinqui_2', 'char_quinqui_3',
          'char_rival_0', 'char_rival_1', 'char_rival_2', 'char_rival_3',
          'char_police_0', 'char_police_1', 'char_police_2', 'char_police_3',
          'char_civil_0', 'char_civil_1', 'char_civil_2', 'char_civil_3'
        ];
        allKeys.forEach(key => {
          try {
            const saved = localStorage.getItem('nb3_v2_' + key);
            if (saved) {
              const img = new Image();
              img.onload = () => {
                const c = this.makeCanvas(img.width, img.height, (ctx) => ctx.drawImage(img, 0, 0));
                this.tex[key] = c;
                if (key === 'tile_road_v') {
                  this.tex.tile_road_h = this.rotateCanvas90(c);
                  this.hasCustomGround = true;
                }
                if (key.startsWith('roof_')) this.hasCustomRoofs = true;
                if (key.startsWith('char_')) this.hasCustomChars = true;
              };
              img.src = saved;
            }
          } catch (e) {}
        });
      },

      clearAllSavedNB3() {
        try {
          Object.keys(localStorage).forEach(k => {
            if (k.startsWith('nb3_')) localStorage.removeItem(k);
          });
        } catch (e) {}
        this.hasCustomGround = false;
        this.hasCustomRoofs = false;
        this.hasCustomChars = false;
        delete this.tex.roof_pharmacy;
        delete this.tex.roof_billar;
        delete this.tex.roof_bank;
        delete this.tex.roof_safehouse;
        this.init();
        renderCharCards();
        renderNB3Previews();
        if (typeof Game !== 'undefined' && Game.updateHud) Game.updateHud();
        showToast('🗑️ Gráficos restaurados por defecto');
      }
    };

    /**
     * ============================================================================
     * 2. PROCEDURAL WEB AUDIO ENGINE (RPM Engine, Rumba-Synth Radio, Bitono Siren)
     * ============================================================================
     */
