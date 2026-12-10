# BARNA 84 8.3.0-alpha.1 — The Crew

Base: ZIP 8.2 ANGEL WALK. Ángel y los 218 archivos originales de assets se conservan byte a byte. Se añaden nueve WebP (293060 bytes comprimidos): retratos 512x512, idles 76x76 y atlas 608x76 de Merche, Toni y Paco. Los nuevos atlas se dibujan a 38x38 unidades con pivote central igual al anterior. Todos usan una llamada de dibujo para el cuerpo; las armas siguen siendo una capa independiente. Los retratos NB3 personalizados tienen prioridad. El HUD ya no reasigna el retrato cuando no cambia.

## Arte
- Merche: pelo negro, cazadora vaquera, camiseta roja y pantalones oscuros; silueta estrecha.
- Toni: pelo muy corto, chaleco marrón, camiseta clara y hombros anchos.
- Paco: gafas, pelo oscuro, chaqueta oliva y botas; silueta estrecha.
- Fuente nueva: `art_source/crew_master.png`; referencia generada en ChatGPT. Conservada con el ZIP, no cargada en runtime. Scripts de preparación en `tools/prepare_crew.py` y `tools/paint_crew_walk.py`.
- 8 poses raster derivadas por personaje, con máscaras calibradas a cada sprite; no son dibujos independientes ni rigs anatómicos. Las fases de contacto real quedan sin verificar desde esta proyección. Revisada la hoja de poses, pendiente aprobación en juego.
- Cadencia por distancia real: Ángel 72, Merche 68, Toni 78 y Paco 74 unidades/ciclo. No se modifican las velocidades, estadísticas, colisiones, misiones ni guardado.
- `#legacywalk`: vuelve a la animación procedural; fallback automático si el atlas no existe o sus dimensiones no coinciden.

## Validación reproducible
`node tests/angel-motion.test.cjs` y `node tests/crew-motion.test.cjs`: pasan. Sintaxis de 13 JS correcta. 218 assets originales idénticos al ZIP base, 24 celdas nuevas distintas y equivalentes a los PNG originales, transparencia real y sin clipping. Pruebas de lógica en VM con Canvas simulado; no equivalen a GPU ni FPS reales.

Chromium headless: intento de apertura de HTML local sin DOM devuelto antes del limite de prueba; no hay captura de motor ni medicion FPS.
