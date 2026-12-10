    /* ===== VEHÍCULOS 2.5D DIRECCIONALES (packs de arte de GPT) =====
       Cada vehículo con pack nuevo se dibuja desde un atlas de N vistas en vez de rotar el sprite cenital.
       Para añadir un coche nuevo: copiar su atlas a assets/vehicles/ y añadir una entrada en DIR_VEH_PACKS
       con los datos de su manifest.json (frameWidth, frameHeight, columns, count, pivotPx, suggestedWorldUnitsPerPixel).
       Si el atlas no carga, el coche se dibuja con el render cenital antiguo (spec.sprite). */
    const DIR_VEH_PACKS = {
      seat600: {
        src: 'assets/vehicles/seat600_cream_8dir.webp',
        fw: 160, fh: 144, cols: 4, count: 8, pivot: [80, 88], scale: 0.36
      }
    };

    const DirVeh = {
      img: {},
      ok(key) { const im = this.img[key]; return !!(im && im.complete && im.naturalWidth); },
      packFor(v) { const k = (VEHICLES[v.specKey] || {}).dirPack; return k && DIR_VEH_PACKS[k] && this.ok(k) ? k : null; },
      frameIndex(angle, count) {
        const tau = Math.PI * 2, a = ((angle % tau) + tau) % tau;
        return Math.round(a / tau * count) % count;
      },
      // Devuelve true si ha dibujado el coche; false para que el motor use el render cenital de siempre.
      draw(ctx, v, braking, tick) {
        const key = this.packFor(v); if (!key) return false;
        const P = DIR_VEH_PACKS[key], im = this.img[key];
        const i = this.frameIndex(v.angle, P.count), s = P.scale;
        const sx = (i % P.cols) * P.fw, sy = Math.floor(i / P.cols) * P.fh;
        const dx = Math.round(v.x - P.pivot[0] * s), dy = Math.round(v.y - P.pivot[1] * s);
        // sombra de suelo bajo el pivote, alargada según la dirección del coche
        const spec = VEHICLES[v.specKey];
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
        ctx.beginPath();
        ctx.ellipse(v.x + 3, v.y - 2, spec.w * 0.55, spec.h * 0.55, v.angle, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.drawImage(im, sx, sy, P.fw, P.fh, dx, dy, P.fw * s, P.fh * s);
        // luces de freno: brillo en la trasera, solo cuando la trasera mira a cámara (coche hacia arriba)
        if (braking && Math.sin(v.angle) < 0.3) {
          const c = Math.cos(v.angle), sn = Math.sin(v.angle), L = spec.w * 0.42, W = spec.h * 0.32;
          const rx = v.x - c * L, ry = v.y - sn * L * 0.8 - 6;
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255, 40, 40, 0.8)';
          [-1, 1].forEach(k => { ctx.beginPath(); ctx.arc(rx - sn * W * k, ry + c * W * k * 0.6, 2.4, 0, Math.PI * 2); ctx.fill(); });
          ctx.restore();
        }
        if (v.sirenOn) {
          const red = Math.floor(tick * 11) % 2 === 0;
          ctx.fillStyle = red ? '#ef4444' : '#38bdf8';
          ctx.fillRect(Math.round(v.x - 4), dy + 6, 8, 4);
        }
        return true;
      }
    };
    Object.keys(DIR_VEH_PACKS).forEach(k => { const im = new Image(); im.decoding = 'async'; im.src = DIR_VEH_PACKS[k].src; DirVeh.img[k] = im; });

    // SEAT 600: coche civil pequeño, lento y ágil. sprite = respaldo cenital si el atlas no carga.
    VEHICLES.seat600 = {
      name: 'SEAT 600', sprite: 'dyane6', dirPack: 'seat600',
      w: 44, h: 24, accel: 200, maxSpeed: 275, turn: 3.0, grip: 0.86, driftGrip: 0.93,
      maxHp: 120, isGangCar: false, isCivilian: true, isPolice: false
    };
