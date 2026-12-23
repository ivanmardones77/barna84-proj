# Pasada de pulido (23-12-2026)
Recorrido completo por pantallas a 1280x720, 844x390 y 390x780. Backup: _backup/pre-pulido/

## Presentación
- Fuentes dentro del juego (assets/fonts, licencia OFL). Antes se pedían a Google: sin conexión fallaban, y varios rótulos del mapa salían en Times porque el nombre iba sin comillas.
- Selección de personaje sin rótulos técnicos; ayuda de teclas solo con ratón/teclado.
- HUD: ajustes siempre tras el ⚙; ESTILO, FAMA y alarmas no salen a cero; nada se pinta encima de las ventanas.
- Ventanas: ✕ único para cerrar; tienda en filas (icono, nombre, precio).
- Fuera los avisos técnicos de calidad/iluminación (el ajuste automático sigue).

## Mundo
- `City25.doorMark`: marca de puerta (aro fino y flecha al acercarte). `City25.plaque` en todos los edificios.
- Carteles TIRÓN / ENCARGO / EL SOPLÓN solo de cerca (`Game.nearP`). El Soplón ya no nace encima de tu coche.
- La cámara se para en el borde del mapa.
- Interiores: en PC se ve la sala entera con paredes; luz en la salida y rótulo del local.

## Juego
- `cartelCaida`: TRINCADO (con búsqueda) / AL HOSPITAL (sin ella). La multa es la misma de antes.
- Lucha: hojas bar_rival y bar_mujer (cambio de paleta de las hojas de rival y Merche); el combate espera a tener las hojas cargadas.
- Golpe exprés: caja fuerte nueva, apaisada o vertical; lados de la huida con el propio juego difuminado.
- `dosToques`: abandonar un minijuego pide un segundo toque en el botón, en vez del confirm() del navegador.
- tools/make_single.py: ahora incluye lectura.css y las fuentes.

## Arte de Muse integrado (tandas 01-03)
Backup: _backup/pre-muse/
- Lucha: bar_rival y bar_mujer pasan a ser las hojas de Muse (v02); la vecina estrena BOLSAZO. Se retira el recoloreado y bar_rival_side9.
- Piso de los Zetas: una ilustración por tramo (vig_escalera, vig_pasillo, vig_salon) en lugar de texturas y muebles sueltos.
- Minijuegos: fondos de dardos, puente, caja fuerte y farmacia. La cámara acorazada también se usa en la caja del Golpe exprés.
- Huida: asfalto con textura.
Pendiente de arte: ver PEDIDO_MUSE_BARNA84.md en la carpeta «arte muse».

## Arte de Muse integrado (tandas 04-09)
Backup: _backup/pre-muse2/ (incluye el arte que ya no se usa)
- Huida: cuatro barrios a los lados (Eixample, Raval, Puerto, Besòs), a pantalla completa en apaisado; saca, llave, nitro y chinchetas con sprite.
- Interiores: una pared por tipo de local (assets/interior11) y piezas de suelo nuevas. En PC la sala se desplaza a la derecha para que el HUD no tape la pared.
- Escenas: cada misión especial tiene su ilustración; fondos propios para TRINCADO y AL HOSPITAL.
- Lucha: fondos de bar y descampado, armas con sprite, hojas laterales de vecina y rival.
- Farmacia: el mancebo tiene tres estados; mano en la caja.
- Iconos: `ICO` y `conIconos()` en js/00-carga.js cambian los emojis por iconos propios.
