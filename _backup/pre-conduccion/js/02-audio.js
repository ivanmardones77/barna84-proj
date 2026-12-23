    const AudioEngine = {
      ctx: null,
      enabled: true,
      engineOsc: null,
      engineGain: null,
      sirenTimer: null,
      sirenHigh: true,
      radioTimer: null,
      radioStep: 0,
      stationIdx: 0,
      stations: ['RADIO RUMBA QUINQUI', 'BARNA SYNTH \'84', 'FRECUENCIA POLICIAL', 'MAKINA DEL BESÒS', 'RADIO OFF'],
      volume: 1.0,
      master: null,
      vibrate: true,
      rainSrc: null,
      ambSrc: null,

      startAmbience() {
        if (this.ambSrc || !this.enabled) return;
        try {
          this.init();
          const len = this.ctx.sampleRate * 3;
          const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate), d = buf.getChannelData(0);
          let last = 0;
          for (let i = 0; i < len; i++) { last = (last + (Math.random() * 2 - 1) * 0.06) * 0.985; d[i] = last * 3; }
          const src = this.ctx.createBufferSource(); src.buffer = buf; src.loop = true;
          const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
          const g = this.ctx.createGain(); g.gain.value = 0.05;
          src.connect(f); f.connect(g); g.connect(this.master); src.start();
          this.ambSrc = src;
          const mk = (freq, type, q) => {
            const sr = this.ctx.createBufferSource(); sr.buffer = buf; sr.loop = true; sr.playbackRate.value = 0.8 + Math.random() * 0.4;
            const fl = this.ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = freq; fl.Q.value = q;
            const gn = this.ctx.createGain(); gn.gain.value = 0.0001;
            sr.connect(fl); fl.connect(gn); gn.connect(this.master); sr.start(); return gn;
          };
          this.waveGain = mk(700, 'bandpass', 0.5); this.windGain = mk(900, 'highpass', 0.4);
          setTimeout(() => this.ambEvent(), 5000 + Math.random() * 6000);
        } catch (e) {}
      },
      zoneMix(wave, wind) {
        if (!this.waveGain || !this.ctx) return;
        const t = this.ctx.currentTime;
        this.waveGain.gain.setTargetAtTime(wave * 0.11, t, 0.4);
        this.windGain.gain.setTargetAtTime(wind * 0.07, t, 0.6);
      },
      stopAmbience() { if (this.ambSrc) { try { this.ambSrc.stop(); } catch (e) {} this.ambSrc = null; } },
      ambEvent() {
        if (!this.ambSrc || !this.enabled || !this.ctx) return;
        const r = Math.random();
        if (r < 0.4) { this.playOneShot(330 + Math.random() * 70, 'square', 0.32, 0.012, 900); }
        else if (r < 0.75) { [0, 0.42, 0.84, 1.26].forEach((t, i) => setTimeout(() => this.playOneShot(i % 2 ? 480 : 640, 'triangle', 0.4, 0.01, 1200), t * 1000)); }
        else { [0, 0.18, 0.5].forEach(t => setTimeout(() => this.playOneShot(520 - t * 200, 'sawtooth', 0.1, 0.012, 700), t * 1000)); }
        setTimeout(() => this.ambEvent(), 7000 + Math.random() * 14000);
      },

      init() {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          this.ctx = new AC();
          this.master = this.ctx.createGain();
          this.master.gain.value = this.volume;
          this.master.connect(this.ctx.destination);
        }
        if (this.ctx.state === 'suspended') this.ctx.resume();
        if (!this.engineOsc) {
          this.engineOsc = this.ctx.createOscillator();
          this.engineGain = this.ctx.createGain();
          this.engineOsc.type = 'sawtooth';
          this.engineOsc.frequency.value = 45;
          this.engineGain.gain.value = 0.0001;
          const filter = this.ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.value = 250;
          this.engineOsc.connect(filter);
          filter.connect(this.engineGain);
          this.engineGain.connect(this.master);
          this.engineOsc.start();
        }
      },

      toggle() {
        this.enabled = !this.enabled;
        const btn = document.getElementById('btnAudio');
        if (this.enabled) {
          this.init();
          btn.textContent = '🔊';
          if (Game.player.inVehicle) this.startRadio();
          showToast('Sonido activado');
          if (Game.weather === 'RAIN') this.setRain(true);
        } else {
          btn.textContent = '🔇';
          if (this.engineGain && this.ctx) this.engineGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.05);
          this.stopSiren();
          this.stopRadio();
          this.stopAmbience();
          this.setRain(false);
        }
      },

      updateEngineRpm(inVehicle, speedRatio) {
        if (!this.enabled || !this.ctx || !this.engineOsc) return;
        const now = this.ctx.currentTime;
        if (!inVehicle) {
          this.engineGain.gain.setTargetAtTime(0.0001, now, 0.08);
          return;
        }
        const gearProgress = (speedRatio * 4) % 1;
        const baseFreq = 42 + (speedRatio > 0.03 ? (34 + gearProgress * 66) : 0);
        this.engineOsc.frequency.setTargetAtTime(baseFreq * (1 + (Math.random() - 0.5) * 0.02), now, 0.05);
        this.engineGain.gain.setTargetAtTime(0.04 + gearProgress * 0.025, now, 0.06);
      },

      cycleRadio() {
        this.stationIdx = (this.stationIdx + 1) % this.stations.length;
        showToast(`📻 ${this.stations[this.stationIdx]}`);
        this.radioStep = 0;
        if (Game.player.inVehicle && this.enabled) this.startRadio();
      },

      startRadio() {
        this.stopRadio();
        if (!this.enabled || this.stationIdx === this.stations.length - 1) return;
        this.init();
        this.radioTimer = setInterval(() => {
          if (!this.enabled || !Game.player.inVehicle || this.stationIdx === this.stations.length - 1) return;
          if (this.stationIdx === 0) {
            return; // la rumba la toca el secuenciador Rumba
            // Rumba catalana bassline + palmas clap rhythm
            const bass = [110, 0, 164.8, 110, 130.8, 146.8, 164.8, 0, 98, 0, 146.8, 98, 123.5, 130.8, 146.8, 0];
            const f = bass[this.radioStep % bass.length];
            if (f > 0) this.playOneShot(f, 'triangle', 0.14, 0.055);
            if (this.radioStep % 4 === 2 || this.radioStep % 8 === 7) this.playOneShot(980, 'square', 0.022, 0.022);
          } else if (this.stationIdx === 1) {
            const arp = [130.8, 155.6, 196.0, 261.6, 196.0, 155.6, 116.5, 146.8];
            this.playOneShot(arp[this.radioStep % arp.length], 'sawtooth', 0.12, 0.03);
          } else if (this.stationIdx === 2) {
            if (this.radioStep % 12 === 0) this.playOneShot(1450, 'sine', 0.07, 0.03);
            if (this.radioStep % 12 === 1) this.playOneShot(1180, 'sine', 0.09, 0.03);
          } else if (this.stationIdx === 3) {
            // Makina: bombo a negra, hat en contratiempo, bajo sincopado
            const st = this.radioStep % 8;
            if (st % 2 === 0) this.playOneShot(120, 'sine', 0.13, 0.11, 42);
            if (st % 2 === 1) this.playOneShot(7200, 'square', 0.03, 0.012);
            const bz = [55, 55, 73.4, 55, 82.4, 55, 73.4, 65.4];
            this.playOneShot(bz[st], 'sawtooth', 0.12, 0.035);
            if (this.radioStep % 16 === 12) this.playOneShot(1760, 'triangle', 0.1, 0.03);
          }
          this.radioStep++;
        }, 160);
      },

      setVolume(v) {
        this.volume = Math.max(0, Math.min(1, v));
        if (this.master && this.ctx) this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.03);
      },

      setRain(on) {
        if (!on || !this.enabled) {
          if (this.rainSrc) { try { this.rainSrc.stop(); } catch (e) {} this.rainSrc = null; }
          return;
        }
        if (this.rainSrc) return;
        try {
          this.init();
          const len = this.ctx.sampleRate * 2;
          const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
          const d = buf.getChannelData(0);
          for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
          const src = this.ctx.createBufferSource();
          src.buffer = buf; src.loop = true;
          const f = this.ctx.createBiquadFilter();
          f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 0.55;
          const g = this.ctx.createGain(); g.gain.value = 0.055;
          src.connect(f); f.connect(g); g.connect(this.master);
          src.start();
          this.rainSrc = src;
        } catch (e) {}
      },

      playCrash(power = 0.5) {
        const p = Math.max(0.2, Math.min(1, power));
        this.playOneShot(130, 'sawtooth', 0.22, 0.12 * p, 38);
        this.playOneShot(70, 'square', 0.16, 0.1 * p, 30);
        setTimeout(() => this.playGlassSmash(), 30);
      },

      playHorn() {
        this.playOneShot(410, 'square', 0.32, 0.05);
        this.playOneShot(520, 'square', 0.32, 0.05);
      },

      stopRadio() {
        if (this.radioTimer) { clearInterval(this.radioTimer); this.radioTimer = null; }
      },

      playOneShot(freq, type, dur, vol = 0.1, slideTo = null) {
        if (!this.enabled) return;
        try {
          this.init();
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
          if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, this.ctx.currentTime + dur);
          gain.gain.setValueAtTime(vol, this.ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
          osc.connect(gain);
          gain.connect(this.master);
          osc.start();
          osc.stop(this.ctx.currentTime + dur);
        } catch (e) {}
      },

      playShotgun() {
        this.playOneShot(155, 'sawtooth', 0.18, 0.18, 34);
        this.playOneShot(85, 'square', 0.14, 0.16, 28);
      },
      playMelee() { this.playOneShot(260, 'triangle', 0.09, 0.11, 95); },
      playExplosion() { this.playOneShot(95, 'sawtooth', 0.42, 0.24, 22); },
      playCash() {
        this.playOneShot(987.7, 'square', 0.07, 0.09);
        setTimeout(() => this.playOneShot(1318.5, 'square', 0.16, 0.09), 65);
      },
      playScreech() { this.playOneShot(520 + Math.random() * 140, 'sawtooth', 0.07, 0.022, 360); },
      playGlassSmash() {
        this.playOneShot(1800, 'square', 0.05, 0.09, 600);
        setTimeout(() => this.playOneShot(2200, 'sawtooth', 0.06, 0.08, 450), 35);
      },

      updateSiren(active) {
        if (!this.enabled || !active) { this.stopSiren(); return; }
        if (!this.sirenTimer) {
          this.sirenTimer = setInterval(() => {
            if (!this.enabled) return;
            this.playOneShot(this.sirenHigh ? 650 : 485, 'triangle', 0.24, 0.075);
            this.sirenHigh = !this.sirenHigh;
          }, 260);
        }
      },
      stopSiren() { if (this.sirenTimer) { clearInterval(this.sirenTimer); this.sirenTimer = null; } }
    };

    /**
     * ============================================================================
     * 3. RPG CHARACTERS (1-10 SCALE) & VEHICLE DEFINITIONS
     * ============================================================================
     */
