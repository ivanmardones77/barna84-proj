# Minijuego «El golpe exprés» (js/28-huida.js)

- Dónde: anillo azul «GOLPE EXPRÉS» en la puerta lateral de la Caja de Ahorros (lado derecho). Se abre tras la misión 2. Repetible (45 s), con récord guardado.
- Fase 1 · LA CAJA: aguja giratoria, tocar en la zona verde 3 veces antes de 14 s. Cada fallo −3 s. Más aciertos = más botín inicial, una chincheta extra y menos estrellas al salir. La zona verde es más ancha con más Maña.
- Fase 2 · LA HUIDA (2,5 km, ~75 s): carretera vertical de 4 carriles. Controles: arrastrar el dedo (volante), A/D, W/espacio nitro, S chinchetas.

## Versión 2 (12 dic 2026): lo que cambia en la huida

**Tráfico en oleadas con sentido** (`spawnPattern`), en vez de coches al azar. Todas dejan camino:
- *single* (1–2 coches), *wall* (muro de 3 coches con un hueco y monedas dentro), *convoy* (camión + 2 coches: da estela), *zig* (zigzag de parejas), *coins* (hilera de sacas), *cones* (obras: conos en 2 carriles), *oil* (mancha de aceite), *wrong* (contramano, con aviso «!» y carril en rojo 1,35 s antes).

**Obstáculos nuevos**: aceite (derrape 0,85 s sin control), conos (−3 y frenazo), coche en contramano (−18).

**Riesgo y premio**: *estela* (ir pegado detrás de un camión/furgón: +40 de velocidad y carga nitro) y los *rozones* ya recargan +5 de nitro además del estilo. El nitro deja de depender solo de los iconos.

**Policía**: además de la patrulla de siempre aparece la **embestidora** (desde ★★): se coloca, marca TU carril en rojo ~1 s y se lanza a 470 px/s. Se esquiva cambiando de carril. Daño 14.

**Etapas con luz propia** (por distancia): Besòs de día → Ronda Litoral al atardecer (600) → Túnel de Vallvidrera (1250–1800, paredes, luces de techo, a oscuras) → Diagonal de noche (1800). Faros del jugador, luces traseras, sirenas con resplandor.

**Sensación de conducción**: parón de 70 ms al chocar, chispas, marcas de frenada al girar fuerte, líneas de velocidad, zoom con nitro/estela, luces de freno, llama de nitro con luz. El resultado muestra rozones, patrullas pinchadas y segundos de estela.

## Números de la simulación (bots, 10 semillas, headless; NO probado en móvil real)
- Bot bueno: gana 9/10 (hp final medio 42). Bot medio: 5/10. Bot descuidado: 7/10. Bot que no hace nada: 0/10 (llega a ~1.100 de 2.500).
- Medallas: oro ≥ 3.000, plata ≥ 2.000, bronce.

## Ajustes
GOAL, STAGES (distancias y oscuridad), lista `pats` en spawnPattern (frecuencias por etapa), `len` de cada oleada, daño en crash/hit, cops (copT, lat, ram, tipo `ram`).
