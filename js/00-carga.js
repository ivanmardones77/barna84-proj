    /* ===== CARGA BAJO DEMANDA DE IMÁGENES =====
       Cada grupo (SPR, ENV, MGI, V5I, V6I, V7I) declara sus imágenes pero no las descarga hasta que el juego
       las pide por primera vez (GRUPO.ok(k) o GRUPO[k]). La pantalla de carga solo espera a las ya pedidas.
       Lo demás se baja poco a poco en segundo plano una vez empezada la partida (Precarga), para que al
       entrar en un local o abrir un minijuego ya esté listo. */
    // Decodifica la imagen en cuanto llega (sin bloquear el hilo principal), para que el primer dibujo no pague el decodificado.
    try { ['700 12px "Chakra Petch"', '600 12px "Chakra Petch"', '12px "Share Tech Mono"'].forEach(f => document.fonts.load(f)); } catch (e) {}   // el canvas no espera a las fuentes: se piden ya
    /* ===== ICONOS PROPIOS =====: los emojis con dibujo propio se sustituyen al escribirlos, en el HTML (conIconos) y en el canvas */
    const ICO = { '📌': 'assets/env/huida_chinchetas.webp', '⏸': 'assets/ui/ico_pausa.webp', '📒': 'assets/ui/ico_album.webp', '🎯': 'assets/ui/ico_misiones.webp', '⚙': 'assets/ui/ico_ajustes.webp', '🗺': 'assets/ui/ico_mapa.webp', '🏏': 'assets/ui/ico_arma.webp', '👊': 'assets/ui/ico_puno.webp', '🚪': 'assets/ui/ico_puerta.webp', '🚗': 'assets/ui/ico_coche.webp', '📞': 'assets/ui/ico_telefono.webp', '☎': 'assets/ui/ico_telefono.webp', '💰': 'assets/ui/ico_dinero.webp', '🩹': 'assets/ui/ico_salud.webp', '🧥': 'assets/ui/ico_chupa.webp', '🚨': 'assets/ui/ico_sirena.webp', '⛽': 'assets/ui/ico_gasolina.webp', '📻': 'assets/ui/ico_radio.webp', '💾': 'assets/ui/ico_guardar.webp', '🔊': 'assets/ui/ico_sonido.webp', '🔇': 'assets/ui/ico_sonido_off.webp', '🔒': 'assets/ui/ico_candado.webp', '🔑': 'assets/ui/ico_ganzua.webp', '👜': 'assets/ui/ico_bolso.webp', '🏁': 'assets/ui/ico_bandera_meta.webp', '⭐': 'assets/ui/ico_estrella.webp' };
    const ICO_RE = new RegExp('(<[^>]*>)|(' + Object.keys(ICO).join('|') + ')\\uFE0F?', 'gu');
    function conIconos(html) { return String(html).replace(ICO_RE, (m, tag, e) => tag || `<img class="ico" alt="" src="${ICO[e]}">`); }
    ['topHud', 'touchControls'].forEach(id => { const el = document.getElementById(id); if (el) el.innerHTML = conIconos(el.innerHTML); });
    (() => {
      const img = {}, C = CanvasRenderingContext2D.prototype, orig = C.fillText;
      for (const k in ICO) (img[k] = new Image()).src = ICO[k];
      C.fillText = function (t, x, y, ...r) {
        const c = typeof t === 'string' ? t.codePointAt(0) : 0; if (!(c > 0x231F)) return orig.call(this, t, x, y, ...r);
        const e = String.fromCodePoint(c), im = img[e]; if (!im || !im.complete || !im.naturalWidth) return orig.call(this, t, x, y, ...r);
        const resto = t.slice(e.length).replace(/^\uFE0F/, ''), s = parseFloat((this.font.match(/([\d.]+)px/) || [0, 14])[1]) * 1.15, an = s + (resto ? this.measureText(resto).width : 0), al = this.textAlign;
        const x0 = x - (al === 'center' ? an / 2 : al === 'right' || al === 'end' ? an : 0);
        this.drawImage(im, x0, this.textBaseline === 'middle' ? y - s / 2 : y - s * 0.84, s, s);
        if (resto) { this.textAlign = 'left'; orig.call(this, resto, x0 + s, y); this.textAlign = al; }
      };
    })();
    window.warmDecode = function (im) { try { im.addEventListener('load', function () { if (im.decode) im.decode().catch(function () {}); }, { once: true }); } catch (e) {} return im; };
    function lazyImages(obj, src) {
      Object.keys(src).forEach(k => {
        Object.defineProperty(obj, k, {
          configurable: true, enumerable: false,
          get() { const im = new Image(); im.decoding = 'async'; im.src = src[k]; Object.defineProperty(obj, k, { value: im, writable: true, configurable: true, enumerable: true }); return im; },
          set(v) { Object.defineProperty(obj, k, { value: v, writable: true, configurable: true, enumerable: true }); }
        });
      });
      Precarga.groups.push([obj, src]);
      return obj;
    }
    const Precarga = {
      groups: [], started: false,
      // tras empezar la partida: 3 imágenes cada 250 ms, solo con la pestaña visible
      start() {
        if (this.started) return; this.started = true;
        // En móvil (táctil) NO se precargan los fondos de minijuegos (MGI): se bajan al abrir el minijuego.
        // Precargarlo todo decodificaba ~25 MB de imágenes en segundo plano mientras se jugaba (tirones y memoria).
        const coarse = !!(window.matchMedia && matchMedia('(pointer:coarse)').matches);
        const skip = coarse && typeof MGI !== 'undefined' ? [MGI] : [];
        const queue = []; this.groups.forEach(([o, s]) => { if (skip.indexOf(o) < 0) Object.keys(s).forEach(k => queue.push([o, k])); });
        const per = coarse ? 1 : 3, gap = coarse ? 400 : 250;
        const step = () => {
          if (!queue.length) return;
          if (!document.hidden) for (let n = 0; n < per && queue.length; n++) { const [o, k] = queue.shift(); void o[k]; }
          setTimeout(step, gap);
        };
        setTimeout(step, 4000);
      }
    };
