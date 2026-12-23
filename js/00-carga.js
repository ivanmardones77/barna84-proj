    /* ===== CARGA BAJO DEMANDA DE IMÁGENES =====
       Cada grupo (SPR, ENV, MGI, V5I, V6I, V7I) declara sus imágenes pero no las descarga hasta que el juego
       las pide por primera vez (GRUPO.ok(k) o GRUPO[k]). La pantalla de carga solo espera a las ya pedidas.
       Lo demás se baja poco a poco en segundo plano una vez empezada la partida (Precarga), para que al
       entrar en un local o abrir un minijuego ya esté listo. */
    // Decodifica la imagen en cuanto llega (sin bloquear el hilo principal), para que el primer dibujo no pague el decodificado.
    try { ['700 12px "Chakra Petch"', '600 12px "Chakra Petch"', '12px "Share Tech Mono"'].forEach(f => document.fonts.load(f)); } catch (e) {}   // el canvas no espera a las fuentes: se piden ya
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
