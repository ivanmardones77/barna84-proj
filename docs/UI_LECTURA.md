# UI de lectura y misiones desde el inicio (v83)

Backup previo: `_backup/pre-ui-misiones/`.

## Texto más grande y cómodo
- `css/lectura.css` (se carga después de `style.css`): variable `--ui` (1.3 en PC, 1.4 en pantalla táctil) que escala los textos
  escritos en línea (`style="font-size:Npx"`) y las reglas con `!important` del HUD, avisos, ventanas y menús.
  Botones de ventana ≥ 40 px (46 px en táctil), interlineado 1.5, ventanas más anchas y con scroll suave.
- `js/30-ui-lectura.js`: los textos del mundo dibujados en canvas (rótulos, avisos de interiores) +18 % solo mientras se pinta
  `Game.render`. Los canvas de Huida, Tapper y Vigilante suben sus fuentes pequeñas (9–13 px → 12–16 px).
- HUD: botones principales PAUSA · ÁLBUM · 🎯 MISIONES · ⚙. Hora, lluvia, luces, cine, táctil, pantalla completa, sonido y guardar
  van tras el ⚙ (en PC ancho abiertos; en móvil cerrados; se recuerda la elección en `localStorage` `barna84_hudmore`).
- Avisos: ya no se pisan con el HUD (se colocan según `--hudB`/`--radB`) y se ocultan mientras hay una ventana abierta.

## Misiones desde el inicio
- Golpe exprés (`28-huida.js`), Piso de los Zetas (`27-vigilante.js`) y encargos personales (`26-encargos.js`, todos `step: 0`;
  el 3.º de cada personaje sigue pidiendo avance de la saga). Tapper no tenía requisito.
- Botón 🎯 MISIONES (`UIL.misiones()`): lista con estado/récord y «📍 MARCAR» (flecha del radar al sitio).
- Al empezar partida nueva (no al cargar) sale un aviso apuntando al botón.

## Otros
- `Interior.music` solo en cabaret: el bar El Chato ya no tiene guitarra (los clientes del bar ya no bailan).
- `25-pulso.js`: las imágenes se precargan y decodifican al cargar el script; si aún no están, se ve «PREPARANDO LA BARRA…» en lugar del dibujo procedural (solo si falla la carga, vuelve al procedural).
- Desbloqueo total (v83b): los 3 encargos de cada personaje abiertos desde el inicio (sin requisito de saga); cada encargo abre por sí mismo las zonas de obras que necesita.

## Ajuste móvil (v84)
- Escala de textos en móvil: horizontal x1.12, vertical x1.1 (PC y tablet siguen en x1.3 / x1.4).
- Máximo 2 avisos a la vez, que duran ~3 s; el resto de rótulos (ticker policial, zona, locutor) se ocultan mientras hay un toast.
- Toast más pequeño y estrecho. Backup: _backup/pre-movil/
