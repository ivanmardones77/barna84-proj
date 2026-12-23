# Ángel - 8.2.0-alpha.1, marcha raster experimental

- Fuente: sprite 8.1 y master conservados sin modificar. El prototipo se deriva de regiones de píxel del original, con fases dirigidas individualmente. No son ocho dibujos nuevos ni una marcha aprobada. El primer intento con polígonos planos se descartó por pérdida de textura. Se revisó cada candidato raster ampliado.
- Orden: contacto R, descenso R, cruce R, elevación R, contacto L, descenso L, cruce L, elevación L. En cenital las articulaciones y contactos físicos exactos no son observables; queda pendiente la aprobación artística y la reproducción en dispositivo real.
- Referencias observadas: esquema de contacto/descenso/cruce/elevación atribuido a Richard Williams (https://165-166.blogspot.com/2016/07/walk-cycles.html); Muybridge, Animal Locomotion plate 49 (https://www.metmuseum.org/art/collection/search/266437), alternancia del paso. No se reutiliza ninguna imagen externa.
- Atlas lossless WebP, 608 x 76, 8 celdas, pivote central, 38 x 38 unidades de juego. Se pinta una celda completa por llamada; armas continúan como capa separada. No se modifica la física ni la velocidad de desplazamiento.
- Cadencia: ciclo por cada 72 unidades de desplazamiento efectivo; parada si no hay movimiento y fallback al sprite anterior si falta el atlas. `#legacywalk` permite comparación directa.
- Exterior e interiores, sólo Ángel. Carga espera la textura base y evita render general detrás de la pantalla de carga. El resto de personajes, colisiones y guardado no cambian.
- Pendientes: marcha dibujada con anatomía nueva, respiración, carrera diferenciada (la base no posee sprint separado), combate, impactos y caída. No se declaran completos.

## Validación de esta entrega
- Sintaxis de los 13 módulos JS: correcta.
- 217 assets anteriores idénticos byte a byte; los ocho frames coinciden en píxeles visibles y alfa con sus PNG.
- Prueba Node con Canvas simulado: ocho fases, cierre, un drawImage para el cuerpo, arma separada, parada, bloqueo, fallback y demás personajes.
- Chromium inicia, pero la navegación al servidor local está bloqueada por la política del entorno (ERR_BLOCKED_BY_ADMINISTRATOR). No hay comprobación visual en motor ni medición GPU/FPS.
