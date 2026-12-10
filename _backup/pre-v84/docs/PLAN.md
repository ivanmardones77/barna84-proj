# Ampliación de BARNA '84 — hoja de ruta y plan de assets

Decisiones tomadas: cuenta personal de Google Play para KITTGAMES · historia de mundo abierto con hilos por barrio y una trama principal corta · cutscenes mixtas (motor + ilustraciones en momentos clave) · primero migrar y luego ampliar · primero plan de assets, luego generar.

## Fases
| Fase | Qué | Arte necesario |
|---|---|---|
| F0 | Migración a proyecto en varios archivos y assets externos (hecho) | No |
| F1 | Motor de escenas: guion en datos, cámara (travelling, paneo, zoom, seguimiento, temblor), diálogos con retrato, barras de cine, cola de eventos | Retratos (ver abajo) |
| F2 | Historia: biblia (premisa, personajes, 4 hilos de barrio + trama principal), misiones definidas en datos, diario y marcadores | No |
| F3 | Interiores v2: habitaciones ilustradas por tipo de local, varias salas y escaleras, NPC con rutinas, luz propia | Sí (alto) |
| F4 | Hojas de sprites animadas y cargador de animaciones | Sí (alto) |
| F5 | Más coches, variantes de color y estados de daño | Sí (medio) |
| F6 | Online (ranking y guardado en la nube) y publicación (PWA o Android con Capacitor) | Iconos y capturas |

## Plan de assets (cerrado antes de generar)
Todos con la configuración de siempre: Nano Banana 2 flash, 1k, una imagen por nodo, agrupados en un solo panel para lanzarlos de una vez. Antes de lanzar cada grupo se calcula el coste con simulate_cost.

### A. Personajes animados (F4)
- Vistas: abajo, arriba, lado (la cuarta se obtiene volteando).
- Jugables (4): quieto 2, andar 6, correr 6, golpear 4, herido 2, caer 4 por vista. 2 hojas por vista.
- Banda y NPC clave (10: Rubio, Toni, Mudo, Vargas, Soplón, mancebo, inspector, taxista, camello, abuela): quieto, andar, golpear y herido en una hoja por vista.
- Civiles, policía y rivales (12 tipos): hoja corta (andar + quieto + caída).
- Total estimado: 50-60 hojas. Riesgo conocido: los personajes salen de lado; se pide vista cenital inclinada explícita y se verifica la primera hoja de cada tipo antes de generar el resto.

### B. Coches (F5)
Ya hay 16 vehículos. Nuevos (14): SEAT 600, SEAT 127, Renault 4L, Citroën 2CV, SEAT 131 patrulla, Ebro furgoneta, camión de basura, autobús (sprite propio), Vespa, Mobylette, Montesa Cota, limusina, Land Rover, Talbot Solara. Los colores y los cuatro estados de daño (limpio, abollado, humo, destrozado) se hacen en el motor con tintes y superposiciones, no con imágenes nuevas.

### C. Interiores (F3)
- 18 habitaciones ilustradas cenitales (bar, banco, farmacia, comisaría, piso franco, taller, cine, recreativos, mercado, trastero, nave, cabaret, empeños, billares, hotel, almacén, sótano, azotea).
- Unas 40 piezas de mobiliario y objetos extra.
- Máscaras de colisión definidas en datos sobre cada habitación.

### D. Historia y cutscenes (F1-F2)
- Retratos con 4 expresiones para 12 personajes (48 imágenes).
- 12 momentos clave ilustrados, 2-3 viñetas cada uno (unas 30 imágenes).
- El resto de cutscenes, en el motor.

### E. Publicación (F6)
Icono, gráfico de funciones, 8 capturas, política de privacidad y clasificación por edades.

## Cámara (motor, sin arte)
Seguimiento con anticipación según velocidad, zoom por velocidad, travelling y paneo a puntos de interés, planos fijos en escenas, temblor por impacto, cámara lenta existente, encuadre de dos objetivos en persecuciones.
