    const TouchInput = {
      joyActive: false,
      joyPointerId: null,
      joyOrigin: { x: 0, y: 0 },
      dx: 0,
      dy: 0,
      buttons: { gas: false, brake: false, drift: false, attack: false, smartHold: false },
      lastUsed: false,

      init() {
        const joyZone = document.getElementById('joyZone');
        const joyBase = document.getElementById('joyBase');
        const joyKnob = document.getElementById('joyKnob');
        const maxDist = 46;

        joyZone.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (this.joyActive) return;
          this.joyActive = true;
          this.joyPointerId = e.pointerId;
          joyZone.setPointerCapture(e.pointerId);
          joyBase.style.borderColor = '#fef08a';
          if (e.pointerType !== 'mouse') this.lastUsed = true;
          const zr = joyZone.getBoundingClientRect();
          const bx = Math.max(62, Math.min(zr.width - 62, e.clientX - zr.left));
          const by = Math.max(62, Math.min(zr.height - 62, e.clientY - zr.top));
          joyBase.style.left = (bx - 58) + 'px';
          joyBase.style.bottom = (zr.height - by - 58) + 'px';
          const rect = joyBase.getBoundingClientRect();
          this.joyOrigin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
          this.updateJoy(e.clientX, e.clientY, joyKnob, maxDist);
        });

        joyZone.addEventListener('pointermove', (e) => {
          if (!this.joyActive || e.pointerId !== this.joyPointerId) return;
          e.preventDefault();
          this.updateJoy(e.clientX, e.clientY, joyKnob, maxDist);
        });

        const endJoy = (e) => {
          if (!this.joyActive || e.pointerId !== this.joyPointerId) return;
          this.joyActive = false;
          this.joyPointerId = null;
          this.dx = 0;
          this.dy = 0;
          joyKnob.style.transform = 'translate(0px, 0px)';
          joyBase.style.borderColor = 'rgba(255, 183, 3, 0.55)';
          joyBase.style.left = '24px';
          joyBase.style.bottom = '24px';
        };

        joyZone.addEventListener('pointerup', endJoy);
        joyZone.addEventListener('pointercancel', endJoy);

        document.querySelectorAll('[data-tbtn]').forEach(btn => {
          const action = btn.getAttribute('data-tbtn');
          btn.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            e.stopPropagation();
            btn.setPointerCapture(e.pointerId);
            btn.classList.add('pressed');
            AudioEngine.init();
            if (e.pointerType !== 'mouse') this.lastUsed = true;
            vibe(12);

            if (action === 'gas') this.buttons.gas = true;
            else if (action === 'brake') this.buttons.brake = true;
            else if (action === 'drift') {
              this.buttons.drift = true;
              if (Game.player.inVehicle && VEHICLES[Game.player.inVehicle.specKey].isPolice) {
                Game.player.inVehicle.sirenOn = !Game.player.inVehicle.sirenOn;
              }
            }
            else if (action === 'attack') {
              this.buttons.attack = true;
              Game.attack();
            }
            else if (action === 'smart') {
              this.buttons.smartHold = true;
              Game.interact(true);
            }
            else if (action === 'exit') Game.interact(true);
            else if (action === 'weapon') Game.cycleWeapon();
            else if (action === 'radio') AudioEngine.cycleRadio();
            else if (action === 'map') Game.toggleFullMap();
          });

          const releaseBtn = () => {
            btn.classList.remove('pressed');
            if (action === 'gas') this.buttons.gas = false;
            else if (action === 'brake') this.buttons.brake = false;
            else if (action === 'drift') this.buttons.drift = false;
            else if (action === 'attack') this.buttons.attack = false;
            else if (action === 'smart') this.buttons.smartHold = false;
          };

          btn.addEventListener('pointerup', releaseBtn);
          btn.addEventListener('pointercancel', releaseBtn);
        });
      },

      updateJoy(cx, cy, knob, maxDist) {
        let rx = cx - this.joyOrigin.x;
        let ry = cy - this.joyOrigin.y;
        const dist = Math.hypot(rx, ry);
        if (dist > maxDist) { rx = (rx / dist) * maxDist; ry = (ry / dist) * maxDist; }
        knob.style.transform = `translate(${rx}px, ${ry}px)`;

        const normDist = Math.min(1, dist / maxDist);
        const deadzone = 0.14;
        if (normDist < deadzone) {
          this.dx = 0; this.dy = 0;
        } else {
          const scaled = (normDist - deadzone) / (1 - deadzone);
          const curved = scaled * (0.45 + 0.55 * scaled);
          const ang = Math.atan2(ry, rx);
          this.dx = Math.cos(ang) * curved;
          this.dy = Math.sin(ang) * curved;
        }
      },

      syncContextMode(inVehicle) {
        document.getElementById('touchOnFoot').style.display = inVehicle ? 'none' : 'flex';
        document.getElementById('touchDriving').style.display = inVehicle ? 'flex' : 'none';
      },

      updateSmartButton(ctxInfo) {
        const btn = document.getElementById('smartContextBtn');
        const iconEl = document.getElementById('smartBtnIcon');
        const lblEl = document.getElementById('smartBtnLabel');
        if (!btn) return;
        btn.style.borderColor = ctxInfo.border;
        btn.style.background = ctxInfo.bg;
        if (this._ico !== ctxInfo.icon) { this._ico = ctxInfo.icon; iconEl.innerHTML = conIconos(ctxInfo.icon); }
        lblEl.textContent = ctxInfo.label;
      }
    };

    /**
     * ============================================================================
     * 5. MAIN GAME ENGINE (CAMPAIGN, TURF CONQUEST, MINIGAMES & SMART AI)
     * ============================================================================
     */
    function plainCross() {
      const base = SpriteAtlas.tex.tile_road_v; if (!base) return SpriteAtlas.tex.tile_crosswalk;
      if (plainCross._src === base) return plainCross._c;
      const w = base.width, h = base.height, c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d'); g.drawImage(base, 0, 0);
      const sw = Math.round(w * 0.4);
      g.save(); g.translate(sw * 2, 0); g.scale(-1, 1); g.drawImage(base, 0, 0, sw, h, 0, 0, sw, h); g.restore();
      g.drawImage(base, 0, 0, Math.round(w * 0.2), h, sw * 2, 0, Math.round(w * 0.2), h);
      c.lw = base.lw; c.lh = base.lh; plainCross._src = base; plainCross._c = c; return c;
    }

