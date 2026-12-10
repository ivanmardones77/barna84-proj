    /* ===== VEHÍCULOS 2.5D DIRECCIONALES (packs de arte de GPT) =====
       Cada vehículo con pack se dibuja desde un atlas de 8 vistas (E, SE, S, SW, W, NW, N, NE) en vez de rotar el sprite cenital.
       Atlas: 4x2 celdas de 160x144, pivote de suelo (80, 88). Ángulo 0 = derecha, positivo horario.
       Añadir un modelo: copiar su atlas a assets/vehicles/, una línea en DIR_VEH_PACKS (src + escala del manifest)
       y poner dirPack en su entrada de VEHICLES. Cada atlas se descarga la primera vez que ese coche sale en pantalla.
       Si no carga, el coche se dibuja con el render cenital antiguo (spec.sprite). Comparar: #legacycars. */
    const DIR_VEH_PACKS = {
      seat600:  { src: 'assets/vehicles/seat600_cream_8dir.webp', scale: 0.36 },
      seat127:  { src: 'assets/vehicles/seat127_orange_8dir.webp', scale: 0.37 },
      r4l:      { src: 'assets/vehicles/renault4l_blue_8dir.webp', scale: 0.38 },
      c2cv:     { src: 'assets/vehicles/citroen2cv_burgundy_8dir.webp', scale: 0.39 },
      solara:   { src: 'assets/vehicles/talbot_solara_olive_8dir.webp', scale: 0.41 },
      seat131p: { src: 'assets/vehicles/seat131_patrol_8dir.webp', scale: 0.40,
                  // luz del techo por vista: [x, y] en px de celda (de los visibleBounds del manifest)
                  beacon: [[80, 40], [72, 33], [80, 35], [88, 33], [80, 40], [80, 34], [80, 36], [80, 34]] },
      vespa:    { src: 'assets/vehicles/vespa_turquoise_8dir.webp', scale: 0.36 },
      mobylette:{ src: 'assets/vehicles/mobylette_burgundy_8dir.webp', scale: 0.36 }
    };

    const DirVeh = {
      on: !/(?:^|[#&])legacycars(?:$|[#&])/.test(location.hash),
      FW: 160, FH: 144, PX: 80, PY: 88,
      img: {},
      atlas(k) {
        let im = this.img[k];
        if (!im) { im = this.img[k] = new Image(); im.decoding = 'async'; im.src = DIR_VEH_PACKS[k].src; }
        return im.complete && im.naturalWidth ? im : null;
      },
      // Devuelve true si ha dibujado el coche; false para que el motor use el render cenital de siempre.
      draw(ctx, v, braking, tick) {
        const spec = VEHICLES[v.specKey], k = spec && spec.dirPack;
        if (!this.on || !k) return false;
        const im = this.atlas(k); if (!im) return false;
        const P = DIR_VEH_PACKS[k], s = P.scale, tau = Math.PI * 2;
        const i = Math.round((((v.angle % tau) + tau) % tau) / tau * 8) % 8;
        const dx = Math.round(v.x - this.PX * s), dy = Math.round(v.y - this.PY * s);
        // sombra de suelo bajo el pivote, orientada con el vehículo
        ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
        ctx.beginPath(); ctx.ellipse(v.x + 3, v.y - 2, spec.w * 0.55, spec.h * 0.55, v.angle, 0, tau); ctx.fill();
        ctx.drawImage(im, (i & 3) * this.FW, (i >> 2) * this.FH, this.FW, this.FH, dx, dy, this.FW * s, this.FH * s);
        // luces de freno: solo cuando la trasera mira a cámara
        if (braking && Math.sin(v.angle) < 0.3) {
          const c = Math.cos(v.angle), sn = Math.sin(v.angle), L = spec.w * 0.42, W = spec.h * 0.32;
          const rx = v.x - c * L, ry = v.y - sn * L * 0.8 - 6;
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255, 40, 40, 0.8)';
          ctx.beginPath(); ctx.arc(rx - sn * W, ry + c * W * 0.6, 2.4, 0, tau); ctx.arc(rx + sn * W, ry - c * W * 0.6, 2.4, 0, tau); ctx.fill();
          ctx.restore();
        }
        if (v.sirenOn) {
          const b = P.beacon ? P.beacon[i] : [80, 30], on = Math.floor(tick * 11) % 2 === 0;
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = on ? 'rgba(80, 160, 255, 0.9)' : 'rgba(80, 160, 255, 0.25)';
          ctx.beginPath(); ctx.arc(dx + b[0] * s, dy + b[1] * s, on ? 5 : 3, 0, tau); ctx.fill();
          ctx.restore();
        }
        return true;
      }
    };

    // Modelos nuevos con pack 2.5D. sprite = respaldo cenital si el atlas no carga.
    // w/h = huella física (colisiones), sacada del tamaño visible del arte a su escala.
    Object.assign(VEHICLES, {
      seat600:  { name: 'SEAT 600', sprite: 'dyane6', dirPack: 'seat600', w: 44, h: 24, accel: 200, maxSpeed: 275, turn: 3.0, grip: 0.86, driftGrip: 0.93, maxHp: 120, isGangCar: false, isCivilian: true, isPolice: false },
      seat127:  { name: 'SEAT 127', sprite: 'r5copa', dirPack: 'seat127', w: 48, h: 25, accel: 220, maxSpeed: 300, turn: 3.0, grip: 0.86, driftGrip: 0.93, maxHp: 135, isGangCar: false, isCivilian: true, isPolice: false },
      r4l:      { name: 'Renault 4L', sprite: 'dyane6', dirPack: 'r4l', w: 50, h: 26, accel: 205, maxSpeed: 285, turn: 2.8, grip: 0.85, driftGrip: 0.93, maxHp: 140, isGangCar: false, isCivilian: true, isPolice: false },
      c2cv:     { name: 'Citroën 2CV', sprite: 'dyane6', dirPack: 'c2cv', w: 51, h: 25, accel: 185, maxSpeed: 260, turn: 2.9, grip: 0.83, driftGrip: 0.92, maxHp: 115, isGangCar: false, isCivilian: true, isPolice: false },
      solara:   { name: 'Talbot Solara', sprite: 'familiar', dirPack: 'solara', w: 57, h: 27, accel: 230, maxSpeed: 320, turn: 2.7, grip: 0.87, driftGrip: 0.94, maxHp: 165, isGangCar: false, isCivilian: true, isPolice: false },
      seat131p: { name: 'SEAT 131 Patrulla', sprite: 'horizon_zeta', dirPack: 'seat131p', w: 56, h: 27, accel: 238, maxSpeed: 330, turn: 2.8, grip: 0.87, driftGrip: 0.94, maxHp: 180, isGangCar: false, isCivilian: false, isPolice: true },
      vespa:    { name: 'Vespa', sprite: 'vespino', dirPack: 'vespa', w: 33, h: 15, accel: 235, maxSpeed: 290, turn: 3.5, grip: 0.85, driftGrip: 0.91, maxHp: 85, isGangCar: false, isCivilian: true, isPolice: false },
      mobylette:{ name: 'Mobylette', sprite: 'vespino', dirPack: 'mobylette', w: 34, h: 14, accel: 225, maxSpeed: 270, turn: 3.6, grip: 0.85, driftGrip: 0.91, maxHp: 80, isGangCar: false, isCivilian: true, isPolice: false }
    });
