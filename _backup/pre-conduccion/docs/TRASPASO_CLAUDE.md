# TRASPASO · BARNA '84: La Era Quinqui (KITTGAMES)

Documento para continuar el trabajo con Claude desde otra cuenta. Pégale a Claude, en el primer mensaje del chat nuevo, el bloque **«Mensaje de arranque»** del final y adjunta este archivo (o pídele que lea `docs/TRASPASO_CLAUDE.md` del repositorio, donde hay una copia).

Fecha del traspaso: 12 de diciembre de 2026.

---

## 1. Quién y cómo se trabaja

- Usuario: **Toni** (cuenta de Tangelean / Ivan Mardones). Idioma: **español** siempre, también en la documentación.
- Reglas fijas del proyecto:
  1. **El motor es suyo.** Nunca sustituirlo por código de GPT u otra IA: de los packs se toma el arte; el código lo escribe Claude sobre el motor existente.
  2. **No dejar assets sin usar.** Si algo no tiene sitio, se le crea uno.
  3. **Optimizar** carga y rendimiento; arreglar el arte que se vea mal.
  4. Antes de tocar nada, **copia de seguridad** en `_backup/pre-<tarea>`; después, **documentar en `docs/`**.
  5. Honestidad: decir qué está probado (navegador de pruebas, bot) y qué no (móvil real).
- Controles en móvil: siempre **joystick + botones redondos** como el resto del juego (nunca flechas). Las peleas y pantallas laterales van **solo en horizontal** («el jugador girará el móvil sí o sí»), con el aviso de girar (`LuchaRot`).
- Preferencia guardada no relacionada: la conexión de Meta Ads es **solo lectura** (no activar nada ni tocar presupuestos).

## 2. Dónde está el proyecto

- Mac: `/Users/ivanmardones/WORK/KITTGAMES/BCN84/barna84-proj` (en el shell del puente: `$HOME/mnt/barna84-proj`).
- GitHub: `ivanmardones77/barna84-proj`, rama `main`. **Toni hace commit y push con GitHub Desktop**; Claude solo deja los cambios con `git add` (en el Mac git no tiene identidad ni credenciales y el puente no deja borrar, así que `git commit` deja `.lock`).
- Último commit visto en el Mac: `0b41f45 anim`. Después quedaron añadidos (sin commit) los cambios de esta sesión; comprobar con `git status` antes de seguir.
- Juego relacionado: **Neon Speed** (`ivanmardones77/kittspeed`, carreras 3D en un solo HTML, en GitHub Pages).

## 3. Arquitectura del juego (Canvas 2D, scripts clásicos en orden)

`index.html` carga `js/00-carga.js` … `js/29-tapper.js`. Todo es global; los módulos nuevos se enganchan **envolviendo** métodos con `w(obj, 'metodo', fn)`.

| Archivo | Qué hace |
|---|---|
| 00–02 | carga, sprites, audio |
| 03-config | `PROTAGONISTS` (Ángel, Merche, Toni, Paco con stats maña/sigilo/volante/chulería/aguante), `VEHICLES` base |
| 03b-vehiculos-dir | coches 2.5D (`DIR_VEH_PACKS`, atlas 4×2 de 8 vistas, celda 160×144) + escala de dibujo `VK_CAR 1.6 / VK_BIG 1.3 / VK_MOTO 1.25` |
| 03c-personajes | `CharArt`: protagonistas 2.5D (`assets/characters25/<id>/<id>_{idle,walk,run,combat}_8dir.webp`, celda 96×128, pie 48,110, filas E,SE,S,SW,W,NW,N,NE) |
| 03d/03e | ciudad 2.5D, interiores |
| 05-game | motor principal (`Game`), campaña `campaignStep` 0–4 (M1 coche, M2 farmacia, M3 encerrona, M4 banco) |
| 08-minijuegos | `MG.start(tipo, {done})`: safe, hotwire, pool, darts, pulso, slots… |
| 09-v5 | luz, `Golpe` (furgón), `Cine` (portadas de periódico), ciudad viva, `V5` (punto de enganche: update/context/renderWorld/renderScreen/onBusted) |
| 10-v6 | `Fama`, `Banda`, `Guerra` (esquinas), `Saga` (actos II–III y finales rey/costa/preso) |
| 11–20 | interiores, acciones, arranque, UI, precarga, `Calle`, `Historia`+`Escena` (escenas de texto), radio, `Zonas` (1 La Mina, 2 Paralelo, 3 Bellvitge, 4 Raval/Puerto, 5 Tibidabo/Barceloneta), atropellos |
| 21-bar | Bar El Chato (clientela, broncas, banda, Vargas reta) |
| 22-lucha | lucha 1v1 lateral (`Lucha.start({rival, venue, onEnd})`), `LuchaArt`, `LuchaRot` |
| 23-bandas | pelea de bandas cenital (`Arena.start({waves, title, onEnd})`) |
| 24-dardos / 25-pulso | minijuegos rehechos |
| **26-encargos** | encargos personales (3 por protagonista) — `docs/ENCARGOS_PERSONALES.md` |
| **27-vigilante** | misión de scroll lateral «El piso de los Zetas» — `docs/VIGILANTE.md` |
| **28-huida** | «El golpe exprés» (caja fuerte + huida vertical) — `docs/GOLPE_EXPRES.md` |
| **29-tapper** | «El Chato a tope» (Tapper en la barra) — `docs/TAPPER.md` |

Formatos de arte clave:
- Hojas de lucha `assets/lucha/<id>_side.webp`: celdas 160×200, pie (80,190), mirando a la derecha. Filas: 0 quieto(4), 1 andar(6), 2 puño(4), 3 patada(4), 4 guardia(2), 5 agachado(2), 6 salto(3), 7 golpeado(2), 8 KO(3), 9 poder(4–5). Fila de poder ancha opcional `<id>_side9.webp` (celdas 320×200, pie 160,190). Botella propia `<id>_botella.webp`.
- Hay hojas de: angel, merche, toni, paco, vargas, rival, mudo, rubio, toni_banda (La Toñi), bar_obrero, bar_borracho, bar_macarra. **Faltan `bar_rival` y `bar_mujer`.**
- Herramienta para convertir una hoja de GPT a ese formato: `skills/barna84-integrar-packs/scripts/hoja_lucha.py` (versión nueva incluida en este paquete).

## 4. Lo hecho en esta sesión (11–12 dic 2026)

1. **Coches más grandes**: tamaños físicos corregidos (ranchera, Panda, R5, 600, 127, furgones) y escala de dibujo global ×1,6 frente a los personajes (la colisión no cambia).
2. **Merche nueva en el mapa** (diseño de las peleas: melena rizada, chaqueta vaquera): andar/quieta/correr/golpe en 8 direcciones. Fuentes: hojas de GPT (frente, perfil, espaldas) + 66 imágenes de Magnific. Script: `_backup/arte_original/merche_magnific/build.py` (+ `cut.py`). Retrato del HUD aún antiguo.
3. **Encargos personales** (26): Ángel (coches), Merche (sigilo, la pensión de su madre), Toni (peleas, los Zetas), Paco (agenda, el cabo Ortega). El 3.º de cada uno ayuda en el final contra Vargas.
4. **El piso de los Zetas** (27): beat'em up lateral con parallax, 4 tramos y jefe El Teniente. Puerta de la Finca La Mina, tras la encerrona.
5. **El golpe exprés** (28): caja fuerte con aguja + huida en carretera vertical (nitro, chinchetas, controles). Puerta lateral de la Caja de Ahorros, tras la misión 2.
6. **El Chato a tope** (29): Tapper en el Bar El Chato (botón en la carta de la barra), con arte nuevo de Magnific en `assets/tapper/`.

Todo probado en el navegador de pruebas (Playwright) y, en los minijuegos, con bots que juegan solos. **Nada probado en un móvil real.**

## 5. Pendiente / ideas

- Arte: hojas de lucha completas de **bar_rival** y **bar_mujer**; `fondo_bar` a más resolución; **retrato nuevo de Merche** para el HUD.
- Arte de **El golpe exprés** (carretera, aceras y edificios desde arriba) y de **El piso de los Zetas** (fondos por capas para escalera, pasillo y salón; matones con chaqueta de los Zetas). Mismo método que el Tapper: Space en Magnific con referencias → recortar → montar.
- Clientes nuevos para el Tapper (boina, vecina, hincha).
- Minijuegos propuestos: **la fuga de la Modelo** (Pac-Man, final preso jugable), La Jefatura (Elevator Action, Merche), la autopista de la costa (OutRun, final costa), Paperboy, Frogger, tiro de feria del Tibidabo, defender la esquina desde la azotea.
- Ajustar dificultad jugando de verdad (números en cada `docs/*.md`).
- Posible versión de escritorio en 3D (opción recomendada: ciudad Three.js con personajes 2D recortados, empaquetada con Electron/Tauri; alternativas Godot o Unity).

## 6. Flujo de trabajo que funciona

1. Copia de trabajo en la nube (clon del repo) para programar y probar.
2. Código nuevo como archivos o parches Python que comprueban que cada texto a cambiar aparece una sola vez.
3. Probar con Playwright headless sobre `python -m http.server`: sin `pageerror`, capturas, `node --check`. Para minijuegos, un bot que pulsa teclas y avanza `update(1/30)` a mano.
4. Desplegar al Mac por el puente: `device_stage_files` (da `mtimeMs`) → comparar md5 con el último despliegue → copiar a `/mnt/user-data/outputs/...` → `device_commit_files` con `expectedMtimeMs`. Arte y binarios: zip → `_backup/x.zip` → `unzip` y `cp --no-preserve=mode,ownership`.
5. Verificar md5 en el Mac, `node --check`, anotar en `docs/` y `git add`. Toni hace commit y push.

Arte con Magnific: Toni genera en la web en **modo Relax** (gratis; desde el conector de Claude cada generación gasta créditos). Claude prepara el Space (nodos con nombre = archivo, referencias conectadas, modelo **Nano Banana 2 con el icono ilimitado**, 1K), Toni lo lanza, Claude descarga las imágenes del Space, recorta el fondo blanco y las monta.

## 7. Spaces de Magnific de esta cuenta

Pertenecen a la cuenta de Magnific conectada (la de Toni). Si la cuenta nueva de Claude se conecta al mismo Magnific, siguen accesibles:
- «BARNA 84 · Merche mapa (vistas que faltan)»: https://www.magnific.com/app/spaces/a3704ae3-cb73-44c1-8424-26d6c8ee8d1d
- «BARNA 84 · Arte del Tapper (El Chato a tope)»: https://www.magnific.com/app/spaces/a3706c51-42a2-412c-a46f-5afd2906ed77

## 8. Mensaje de arranque (pegar en el chat nuevo)

> Soy Toni. Seguimos con mi juego **BARNA '84: La Era Quinqui** (KITTGAMES), un GTA2 en Canvas 2D ambientado en la Barcelona de 1984. Adjunto TRASPASO_BARNA84.md con todo el contexto: léelo entero antes de nada y sigue sus reglas (mi motor es mío, no dejar assets sin usar, backup antes y docs después, controles de joystick y botones redondos, peleas en horizontal, todo en español).
> El proyecto está en mi Mac en `/Users/ivanmardones/WORK/KITTGAMES/BCN84/barna84-proj` y en GitHub `ivanmardones77/barna84-proj` (rama main). Yo hago commit y push con GitHub Desktop; tú solo `git add`.
> Instala las skills del paquete (barna84-integrar-packs y juego-html-arte-ia) si puedes. Primero comprueba con `git status` en qué estado está el repo y dime en dos líneas qué ves. Luego seguimos con: [lo que toque].

## 9. Para la memoria de la cuenta nueva (opcional)

Si quieres que la cuenta nueva te recuerde, puedes decirle «recuerda esto»:
- Me llamo Toni; trabajo en marketing en Tangelo Games Spain (community manager de un social casino de slots); hablo español e inglés.
- Tengo el juego BARNA '84 (KITTGAMES) en `/Users/ivanmardones/WORK/KITTGAMES/BCN84/barna84-proj` y en GitHub `ivanmardones77/barna84-proj`; otros juegos: Neon Speed (kittspeed), GYMBROS, Whisker Bingo, El Faro de Roca Gris, MundiCash Juegos.
- Con Meta Ads, solo leer: nunca activar nada ni tocar presupuestos.
