# Conducción (23 dic 2026)
Backup: `_backup/pre-conduccion/`

## Rendimiento en ordenador
Medido en el Mac del proyecto (M1, Chrome con GPU). Antes: 37-41 ms por fotograma (~25 fps) y 72 ms en la playa.
- `ctx.imageSmoothingQuality = 'high'` en `Game.render` era casi todo el coste (24 ms frente a 4). Ahora `Game.suave` = 'medium'. **No volver a poner 'high' en el lienzo principal.**
- La playa guardaba 4 franjas horneadas; con una ventana alta hacían falta 5-6 y se rehorneaban en cada fotograma. Ahora `City25._shMax` sigue a la pantalla.
- El regulador (15-precarga.js) tiene un paso más: suavizado bajo + luz clásica → sin viñeteado ni tinte (`Game.sinFiltro`) → sin lluvia.

## Física (js/32-conduccion.js)
Una sola física para jugador, policía y rivales: `Conduccion.paso` (fuerzas) + `mover` (paredes) + `choques` (entre coches). El tráfico civil va por carriles y pasa a física al recibir un golpe (`v.ko`).
- Ajustes por coche en `PERS`: velocidad, aceleración, frenada, agarre, cola, respuesta, balanceo, masa. `BASE.top` 0,86: los coches llegan a su velocidad (antes el rozamiento los dejaba en el 59-72 %).
- Freno y marcha atrás separados. Derrape con freno de mano (y con gas en los de tracción trasera); al enderezar bien, impulso.
- Paredes: solo se pierde y se daña por la parte del golpe que va hacia la pared; rozar resbala.
- `Conduccion.ayuda`: endereza con la calle al soltar el volante.

## Policía
- Solo saben dónde estás si te ven (`vigila`, línea de visión). Si no, van al último sitio (marca «?») y buscan por los cruces. El calentón baja cuando no te ven, y más si estás parado.
- Papeles: caza, corta (desde ★★★, se adelanta al siguiente cruce) y embestida avisada con «!» (0,7 s).
- Cambiar de coche sin que te vean baja 1,3 estrellas (una vez por coche). La dificultad sigue en 31-dificultad.js.

## Gráficos
Giro suavizado entre las 8 vistas, balanceo y cabeceo, saltos con sombra, abolladuras al 66 % y 33 % de chapa (`DirVeh.danado`), 9 colores nuevos de coche civil (`TINTES`), marcas de rueda continuas, humo, polvo, agua en lluvia, luces de freno también en el tráfico y la policía.

## Contenido (js/33-retos-coche.js y 16-calle.js)
- 5 circuitos contra 3 rivales; premio por puesto. Se ven cuando su zona está abierta.
- Coches por encargo: lista de 3 modelos en el panel de misiones, entrega en los garajes del Besòs.
- Mejoras de motor, frenos y ruedas en el garaje del piso franco y en el desguace; se guardan con el coche.
- 6 rampas antes de cruces (`Conduccion.creaRampas`).

## Probado
Navegador automático y bots. Sin probar por una persona ni en teléfono.
