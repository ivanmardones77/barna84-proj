# Encargos personales (js/26-encargos.js)

Cada protagonista tiene tres encargos propios, cosidos a la historia principal. Solo se juegan los del personaje que llevas.
Se ofrecen con una llamada (📞) y un anillo del color del personaje en el sitio del contacto; botón ENCARGO al llegar a pie.

| Cuándo se abre | Ángel (volante) | Merche (sigilo) | Toni (pelea) | Paco (contactos) |
|---|---|---|---|---|
| Tras la misión 1 | La bujía del primo: roba un SEAT 1430 y llévalo a los Garatges sin daños (150 s) | El plazo de la pensión: 3 tirones sin quemarte (calentón < 3) | Mi bloque, mis normas: pelea 1v1 contra un camello de los Zetas en los Bloques | La agenda: tres cabinas en 220 s |
| Tras la encerrona (paso 3) | El Copa de los Zetas: vuelta de 6 controles en 95 s y esconderlo en el piso franco | La receta de Vargas: colarse en la farmacia sin calentón, caja fuerte, volver sin cola | Lo que Vargas no cobrará: tres morosos (uno se pone chulo: pelea) | Pinchar la emisora: robar un Zeta y llevarlo a los Garatges sin cola |
| Acto III de la saga | El coche de la huida: Santana + preparar motor → **+30 s** en la persecución de Vargas | Las tres gracias: matones en la Pensión Lola (bandas) + copiar la libreta del Chato → **+3.000/+5.000 PTA** en el final | Cara a cara con los Zetas (Bellvitge): bandas + jefe → **menos policía** con Vargas | El cabo Ortega: sobre de la parroquia a la comisaría → **+20 s** y, si acabas preso, conservas más ahorros |

- Requisitos: paso de campaña / acto de saga y que las zonas de los puntos estén abiertas.
- Pasos reutilizan lo que ya hay: robar/llevar coches, controles, tirones (stats.tirones), MG safe/hotwire, Lucha, Arena, calentón.
- Si te detienen, se acaba el tiempo o pierdes el coche del encargo, falla y se puede repetir a los 20 s.
- Guardado en saveExtra.encargos (hechos, banderas, avisos). Se reinicia al empezar partida nueva.
- Para añadir/editar: tabla DEFS al principio del archivo.
