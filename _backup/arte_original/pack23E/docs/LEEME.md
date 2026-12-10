# BARNA '84 — 23E, estudios de movimiento (NO INTEGRAR)

Se conservan 20 dibujos generados en tres pruebas de movimiento (Rival SE: 8; Cazador SE: 6; Cazador E: 6) y un dibujo individual de contacto de Toni E. Son candidatos, no ciclos aprobados. Ninguno tiene las ocho direcciones de movimiento. Las pruebas de golpe y de continuidad individual produjeron carteles o movimientos distintos de lo solicitado: no se exportan como ataques.

Los dibujos de movimiento proceden de GIF generados en bloque; no se ha validado una cadena de dibujos individual. Los originales están en `source/`; los recortes PNG conservan la forma, sin deformar la pose de reposo. Estándar y HD son dos muestreos del mismo dibujo, no dibujos extra. Se aplicó croma/retirada de damero, traslación de cada dibujo y una escala fija por secuencia. El pivote de contacto se estima y no se ha comprobado el deslizamiento en el juego. No se han añadido fotogramas inventados, espejados o repetidos. No sustituir automáticamente el arte existente. Abrir `visor.html` y comparar normal y x0,5; los GIF son bucles de diagnóstico, con saltos todavía visibles.

Siguiente prioridad: una marcha lateral con ocho fases reales (contacto, descenso, cruce, elevación por cada pierna), seguida de su opuesta, y después el golpe con anticipación, impacto y recuperación. Referencia de tiempos: https://animation.monmouth.edu/instruct/animation/walk-cycle/ (consulta 10/12/2026). La foto de marcha de Muybridge se consultó como referencia textual, no se incorporó al arte ni se certificaron contactos con ella. Las muestras fotográficas de búsqueda se observaron como referencia general, no son pruebas de los movimientos del personaje.

No se ha cambiado el motor de Claude ni ejecutado el juego actual. El rendimiento móvil sigue sin comprobarse.

Visor: sintaxis JavaScript comprobada con Node. Chromium headless no completó la prueba (timeout); reproducción interactiva no verificada en navegador.
