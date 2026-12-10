# BARNA '84: La Era Quinqui — proyecto

Juego top-down estilo GTA 2 ambientado en la Barcelona de 1984. Canvas 2D, sin dependencias ni paso de compilación.

## Probarlo en local
Hace falta servir la carpeta (el navegador no deja cargar imágenes procesadas desde `file://`):

    cd barna84-proj
    python3 -m http.server 8080      # y abre http://localhost:8080

## Un solo HTML (para compartir una prueba rápida)

    python3 tools/make_single.py     # crea dist/barna84-single.html

## Estructura
- `index.html`: marcado de la interfaz y carga de scripts, en orden.
- `css/style.css`: estilos.
- `js/NN-nombre.js`: scripts clásicos que comparten ámbito global; el orden de carga importa.
  01 sprites · 02 audio · 03 config y personajes · 04 entrada táctil · 05 motor del juego · 06 modales · 07 carga de imágenes · 08 minijuegos · 09 luz, golpe, cine, ciudad, rumba · 10 banda, guerra, fama, cromos, saga · 11 mundo ampliado, interiores, vida · 12 acciones y tiendas · 13 arranque.
- `assets/`: imágenes webp por grupo (`art`, `spr`, `env`, `mg`, `v5`, `v6`, `v7`). Los `*_SRC` de los scripts apuntan aquí.
- `docs/PLAN.md`: hoja de ruta de la ampliación y plan de assets.
- `tools/make_single.py`: compila el HTML único.

## Notas
- Guardado: `localStorage` (`barna84_save_v2`).
- Medidor de rendimiento: añade `#perf` a la dirección.
- La fuente se carga de Google Fonts; para la app Android hay que alojarla en local (pendiente).
