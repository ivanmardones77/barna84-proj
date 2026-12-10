# Coches 2.5D (vista nueva)

Los coches pasan de sprite cenital rotado a un atlas de 8 vistas (E, SE, S, SW, W, NW, N, NE) con cámara elevada fija.
Cada coche cambia cuando tiene su pack; mientras tanto se sigue viendo con su sprite cenital.

## Hecho
- SEAT 600 crema (pack GPT 01): `assets/vehicles/seat600_cream_8dir.webp` (+ `.json` con el manifest original).
- Motor: `js/03b-vehiculos-dir.js` (registro `DIR_VEH_PACKS` + `DirVeh.draw`). En `js/05-game.js` el bloque
  "Vehicles + Radio Cassette" llama a `DirVeh.draw()` y, si no hay pack o no ha cargado, usa el render antiguo.
- El SEAT 600 es un coche nuevo (`VEHICLES.seat600`): uno aparcado junto al piso franco y entra en el tráfico civil.
- Colisiones, físicas, guardado y resto de assets: sin cambios.

## Añadir un coche nuevo desde un pack
1. Copiar el atlas a `assets/vehicles/<id>_8dir.webp` y su manifest a `assets/vehicles/<id>_8dir.json`.
2. Añadir una entrada en `DIR_VEH_PACKS` con frameWidth, frameHeight, columns, count, pivotPx y la escala.
3. Poner `dirPack: '<id>'` en el vehículo de `VEHICLES` (uno existente, p. ej. `taxi`, o uno nuevo).
4. Probar en local: girar 360°, aparcado, conduciendo y bajo un edificio.

## Qué pedir a GPT en cada pack (para que encaje igual que el 600)
- Misma cámara y misma inclinación que el SEAT 600 aprobado; mismo estilo pixel art sucio y oxidado.
- 8 vistas cada 45°, orden E, SE, S, SW, W, NW, N, NE; atlas 4x2 de 160x144 px, fondo transparente.
- Coche centrado con el punto de contacto con el suelo en (80, 88) de cada celda.
- Escala relativa real (un SEAT 131 más largo que el 600, una furgoneta más alta).
- Policía: luces del techo en una capa aparte o en un atlas extra "encendidas".
